# What Rewindkey does for this app

The [`vinext`](vinext/) starter is an invoicing app for many companies. Its code is about invoices.
This page lists the rest: what happens around that code, and what you would build to get the same
on a web framework, a Postgres database and a job queue of your own.

| | In the starter | On your own |
|---|---|---|
| **Tables** | A declaration in [`table.ts`](vinext/app/invoices/table.ts). Reads and writes get their types and rules from it. | Migrations, a model that mirrors them, checks at the edge |
| **One company cannot see another** | Each company has a database of its own. There is no `company_id` to forget. | A filter in every query, and row-level security behind it |
| **Sign-in** | Three tables in [`rewindkey.toml`](vinext/rewindkey.toml) and a form | Password hashes, sessions, cookies, limits on attempts |
| **Who may do what** | `.can(Invoices.write)` on the function | A roles table, invitations, a check in each handler |
| **Live lists** | `.use()` in the component | A socket server, channels, and code that says what changed |
| **Work after a payment** | `after(sendReceipt, ...)` in the transaction | An outbox table, a worker, retries |
| **Work every night, for each company** | `.schedule(every.day().at(4, 0).perTenant())` | A cron, a lock, a loop that survives a crash |
| **Keys** | A key that goes to one host and never into your code | An environment variable that every package can read |
| **A mistake in one company's data** | `rewindkey tenant restore` puts that company back, up to an hour | A restored backup beside the live database, and a script to copy rows |

## A payment, in full

This is the function behind the button **Record payment**, from
[`payments.ts`](vinext/app/invoices/payments.ts):

```ts
export const recordPayment = mutation()
  .route(Http.post("/api/invoices/:invoice/payments"))
  .can(Invoices.write)
  .limit(Limit.perUser(30).perMinute())
  .input({
    id: payments.id,
    invoice: payments.invoice,
    cents: payments.cents,
  })
  .problems(Billing.notFound, Billing.closed, Billing.tooMuch)
  .handle(async ({ id, invoice, cents }) => {
    if ((await payments.get(id)) !== null) return { id };

    const found = await invoices.get(invoice);
    if (found === null) return Billing.notFound.raise();
    if (found.owed === 0) return Billing.closed.raise();
    if (cents > found.owed) return Billing.tooMuch.raise({ owed: found.owed });

    const owed = found.owed - cents;
    await payments.insert({ id, invoice, cents });
    await invoices.update(invoice, owed === 0
      ? { owed, status: invoices.status.paid }
      : { owed });
    // Runs once this is saved, and not at all if it is not.
    await after(sendReceipt, { payment: id });
    return { id };
  });
```

- It is one transaction. Two people who take the last 100 euros at the same moment cannot both
  succeed: the second run sees the first payment.
- The page chose the payment's id. A request that is sent twice records one payment.
- The receipt is asked for in the same transaction, so no payment is saved without it.
- Every open list that shows this invoice changes, without a line of code for it.
