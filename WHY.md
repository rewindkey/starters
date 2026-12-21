# Why the starter looks like this

The [`vinext`](vinext/) starter is a small invoicing app: people sign up, each gets a company of
their own, and they create invoices, take payments, send receipts and follow up on what is overdue.
None of that is unusual. What is unusual is how little of the code is about anything other than
invoices.

This page goes through the app one concern at a time. For each: what the starter writes, and a
typical way to build the same thing yourself on a usual stack: a web framework, a Postgres
database, an auth library, Redis, a job queue and a CI pipeline. The do-it-yourself snippets are
shortened, and real ones grow error handling, tests and operations around them.

- [Tables instead of migrations](#tables-instead-of-migrations)
- [A database per company](#a-database-per-company)
- [Sign-up and sessions](#sign-up-and-sessions)
- [Who may do what](#who-may-do-what)
- [Money that adds up](#money-that-adds-up)
- [A payment is one transaction](#a-payment-is-one-transaction)
- [Sending twice is safe](#sending-twice-is-safe)
- [Errors the page can show](#errors-the-page-can-show)
- [Work after the commit](#work-after-the-commit)
- [A key your code sends to one host](#a-key-your-code-sends-to-one-host)
- [Rate limits](#rate-limits)
- [Scheduled work for every company](#scheduled-work-for-every-company)
- [Totals and rankings without scans](#totals-and-rankings-without-scans)
- [Deploys and previews](#deploys-and-previews)
- [What is left to write](#what-is-left-to-write)

## Tables instead of migrations

**With the starter** a table is a TypeScript declaration, and the same declaration types every read
and write ([`app/invoices/tables.ts`](vinext/app/invoices/tables.ts)):

```ts
export const customers = table.tenant(
  "customers",
  {
    id: t.id(),
    title: t.text().min(1).max(120),
    email: t.text().min(3).max(200),
    createdAt: t.timestamp().default(t.now),
  },
  (c) => ({ byTitle: t.index(c.title) }),
);
```

**Yourself** it is a migration, a model or query layer that mirrors it, and validation repeated at
the edge:

```sql
-- migrations/0003_customers.sql
CREATE TABLE customers (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id  uuid NOT NULL REFERENCES companies(id),
  title       text NOT NULL CHECK (length(title) BETWEEN 1 AND 120),
  email       text NOT NULL CHECK (length(email) BETWEEN 3 AND 200),
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX customers_by_title ON customers (company_id, title);
```

```ts
// models/customer.ts, kept in step with the migration by hand
export const CustomerInput = z.object({
  title: z.string().min(1).max(120),
  email: z.string().min(3).max(200),
});
export type Customer = { id: string; companyId: string; title: string; email: string; createdAt: Date };
```

Then a migration runner in the deploy, and a plan for the day a column changes while the old code
is still serving.

## A database per company

**With the starter** two lines of `rewindkey.toml` give every person who signs up a company of their
own, and every `table.tenant` has a separate copy in each company's database:

```toml
[auth.tenants]
mode = "personal"
```

A query never names the company. It reads the caller's database and cannot reach another one.

**Yourself** every table carries a `company_id`, and every query must filter on it. One forgotten
`WHERE` shows one customer another customer's invoices, so you add row-level security as a second
line:

```sql
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
CREATE POLICY invoices_company ON invoices
  USING (company_id = current_setting('app.company_id')::uuid);
```

```ts
// Every request, before any query:
await db.query("SELECT set_config('app.company_id', $1, true)", [session.companyId]);
```

Then the connection pool has to keep that setting inside the request's transaction. The background
jobs need the same care, and an admin path has to bypass the policy without leaking it.

## Sign-up and sessions

**With the starter** sign-up, sign-in and passwords are a setting:

```toml
[auth]
mode = "builtin"

[auth.sign_up]
open = true
require_email_verification = false
```

Functions read the caller from their context. The sign-in page
([`app/sign-in/`](vinext/app/sign-in/)) is a form.

**Yourself** you pick an auth library or a hosted provider. You store password hashes, issue and
rotate session cookies, protect forms against cross-site requests, throttle sign-in attempts,
create the company on first sign-up, and write the reset-password email flow:

```ts
app.post("/sign-up", async (req, res) => {
  const { email, password } = SignUp.parse(req.body);
  const hash = await argon2.hash(password);
  const user = await db.transaction(async (tx) => {
    const company = await tx.insert(companies).values({ name: email }).returning();
    return tx.insert(users).values({ email, hash, companyId: company[0].id, role: "owner" }).returning();
  });
  const session = await sessions.create(user[0].id);
  res.cookie("sid", session.id, { httpOnly: true, secure: true, sameSite: "lax" });
  res.redirect("/");
});
```

## Who may do what

**With the starter** permissions and roles are values
([`app/invoices/access.ts`](vinext/app/invoices/access.ts)):

```ts
export const Invoices = permissions("invoices", {
  create: {},
  pay: {},
  followUp: {},
  void: { assignable: false }, // just the owner may void
});

export const Roles = roles({
  admin: [Invoices.create, Invoices.pay, Invoices.followUp, Platform.members.manage, Platform.invites.create],
  member: [Invoices.create, Invoices.pay, Invoices.followUp],
});
```

Each function names the one permission it needs:

```ts
export const recordPayment = mutation().can(Invoices.pay) /* … */;
```

**Yourself** you build a roles table, membership and invitations, and a check in every handler that
nobody forgets:

```ts
function requirePermission(session: Session, permission: Permission) {
  const role = ROLES[session.role];
  if (!role?.includes(permission)) throw new HttpError(403, "forbidden");
}

app.post("/invoices/:id/payments", requireSession, async (req, res) => {
  requirePermission(req.session, "invoices.pay");
  // …
});
```

## Money that adds up

**With the starter** an amount is money, a whole number of minor units and its currency:

```ts
total: t.money(),
paid: t.money().default(Money.zeroOf(t.self.total)),
// …
const paid = invoice.paid.plus(Money.of(minor, invoice.total.currency));
```

**Yourself** you choose between `numeric` and integer cents, keep the currency in another column,
and make sure no code path adds a euro to a dollar or a float creeps in from a form:

```sql
total_minor bigint NOT NULL,
total_currency char(3) NOT NULL,
paid_minor bigint NOT NULL DEFAULT 0,
CHECK (paid_minor <= total_minor)
```

## A payment is one transaction

**With the starter** a `mutation()` is one transaction on the caller's database. A thrown problem
or an error rolls back everything it wrote
([`app/invoices/[id]/payments.ts`](vinext/app/invoices/[id]/payments.ts)):

```ts
await payments.insert({ id: paymentId, invoice: invoice.id, amount /* … */ });
const updated = await invoices.update(invoice.id, {
  paid, balance: invoice.total.minor - paid.minor, status: invoices.status.parse(status),
});
```

A conflicting write is retried for you.

**Yourself** you open the transaction, pick an isolation level, lock the row so two payments at the
same moment cannot both pass the balance check, and retry on serialization failures:

```ts
await withRetry(() =>
  db.transaction(async (tx) => {
    const [invoice] = await tx.execute(
      sql`SELECT * FROM invoices WHERE id = ${id} AND company_id = ${companyId} FOR UPDATE`,
    );
    if (amount > invoice.total_minor - invoice.paid_minor) throw new Overpayment();
    await tx.insert(payments).values({ id: paymentId, invoiceId: id, amountMinor: amount, companyId });
    await tx.update(invoices).set({ paidMinor: invoice.paid_minor + amount }).where(eq(invoices.id, id));
  }, { isolationLevel: "serializable" }),
);
```

## Sending twice is safe

**With the starter** the page chooses the payment's id, so a request sent twice after a dropped
connection records one payment:

```ts
const previous = await payments.get(paymentId);
if (previous) {
  if (previous.invoice !== invoice.id || Number(previous.amount.minor) !== minor) {
    Invoicing.paymentConflict.raise();
  }
  return invoiceSummary(invoice);
}
```

**Yourself** it is the same rule, plus an idempotency-key table or middleware that stores responses,
expires them, and holds a lock while the first attempt is still running.

## Errors the page can show

**With the starter** what can go wrong is declared once, with a status, a message and the form
field it belongs to ([`app/invoices/problems.ts`](vinext/app/invoices/problems.ts)):

```ts
overpayment: {
  message: "A payment of {amount} is more than the {remaining} still owed",
  status: 409,
  field: "amount",
  params: { amount: t.int32(), remaining: t.int32() },
},
```

A function lists the problems it may raise, and the page gets them as typed values:

```ts
.problems(Invoicing.notFound, Invoicing.isVoid, Invoicing.paymentConflict, Invoicing.overpayment)
```

**Yourself** you design an error format, map exceptions to status codes, keep the client's copy of
the codes in step, and attach errors to form fields by hand.

## Work after the commit

**With the starter** the receipt is declared inside the payment's transaction and runs after it
commits, at least once, with the same delivery id on every attempt:

```ts
// Declared here, run after the commit: no receipt for a payment that was rolled back.
await after(sendReceipt, { invoiceId: invoice.id, paymentId, amount: minor, currency });
```

```ts
export const sendReceipt = action()
  .input({ invoiceId: t.text(), paymentId: t.text(), amount: t.int32(), currency: t.text() })
  .handle(async (receipt, { fetch, secret, log, id }) => {
    // …
    const reply = await fetch(RECEIPTS_URL, {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "idempotency-key": id },
      json: receipt,
    });
    if (!reply.ok) throw new Error(`the receipt service answered ${reply.status}`);
  });
```

**Yourself** sending the webhook inside the transaction sends receipts for payments that roll back,
and sending it after the commit loses receipts when the process dies in between. The usual answer
is an outbox: a table written in the same transaction, a worker that polls it, retries with
backoff, and a place for deliveries that keep failing:

```sql
CREATE TABLE outbox (
  id bigserial PRIMARY KEY, kind text NOT NULL, payload jsonb NOT NULL,
  attempts int NOT NULL DEFAULT 0, next_at timestamptz NOT NULL DEFAULT now(), dead boolean NOT NULL DEFAULT false
);
```

```ts
// worker.ts, deployed and monitored as its own process
for (;;) {
  const jobs = await db.execute(sql`
    SELECT * FROM outbox WHERE NOT dead AND next_at <= now()
    ORDER BY id LIMIT 20 FOR UPDATE SKIP LOCKED`);
  for (const job of jobs) await deliver(job).catch((e) => reschedule(job, e));
  await sleep(1000);
}
```

## A key your code sends to one host

**With the starter** the receipt service's key is bound to its host in `rewindkey.toml` and set
with `rewindkey secret set RECEIPT_WEBHOOK_KEY`:

```toml
[secrets.RECEIPT_WEBHOOK_KEY]
to = "hooks.example.com"
as = "bearer"
```

**Yourself** it is an environment variable or a secrets manager. Any code with access to the
process can read it and send it anywhere.

## Rate limits

**With the starter** a limit is a value shared by the functions that use it
([`app/invoices/writeLimit.ts`](vinext/app/invoices/writeLimit.ts)):

```ts
export const writeLimit = Limit.perUser(60).perMinute();
// …
mutation().can(Invoices.pay).limit(writeLimit)
```

**Yourself** you add Redis, a counter with a window, and middleware on every write route:

```ts
const key = `rl:${session.userId}:${Math.floor(Date.now() / 60_000)}`;
const count = await redis.incr(key);
if (count === 1) await redis.expire(key, 60);
if (count > 60) throw new HttpError(429, "slow down");
```

## Scheduled work for every company

**With the starter** a schedule is part of the function, and `.perTenant()` runs it once for each
company, in that company's database
([`app/invoices/markOverdue.ts`](vinext/app/invoices/markOverdue.ts)):

```ts
export const markOverdue = mutation()
  .schedule(every.day().at(4, 0).perTenant())
  .handle(async (_input, { log }) => {
    for await (const row of invoices.byStatusDue(invoices.status.open).dueBefore(Timestamp.now())) {
      await invoices.update(row.id, { status: invoices.status.overdue });
    }
  });
```

**Yourself** you need a cron somewhere, a lock so two instances do not both run it, a loop over
every company that survives a crash halfway, and the row-level security setting set again for each
company.

## Totals and rankings without scans

**With the starter** the indexes are declared next to the table, including a running sum per
currency:

```ts
(i) => ({
  byBalance: t.index(i.currency, i.balance),
  outstandingPerCurrency: t.sum(i.balance).per(i.currency),
  byStatusDue: t.index(i.status, i.dueAt),
})
```

```ts
const outstanding = await invoices.outstandingPerCurrency(currency);
const largest = await invoices.byBalance(currency).descending().first(5);
```

**Yourself** `SUM(...) GROUP BY currency` scans more rows as the company grows. Keeping it fast
means a summary table kept up to date by triggers or by every write path, or a materialized view
and a schedule to refresh it.

## Deploys and previews

**With the starter** a push to the production branch deploys Production, and a branch named
`preview/<name>` gets its own preview:

```toml
[environments]
production = "__PRODUCTION_BRANCH__"
preview    = "preview/%s"
```

**Yourself** you write the CI pipeline, the container or server setup, the database migrations step,
preview databases with seed data, and the clean-up when a branch is deleted.

## What is left to write

The starter's server code is the invoicing itself: tables, permissions, problems, the payment rule,
the receipt and the overdue check. The rest of this page is what the platform does around that
code, so the app stays small enough to read in one sitting.
