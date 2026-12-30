import { Http, Limit, mutation, query } from "@rewindkey/sdk";
import { Invoices } from "../access";
import { Billing } from "./problems";
import { invoices, payments } from "./table";

export const listInvoices = query()
  .route(Http.get("/api/invoices"))
  .can(Invoices.read)
  .handle(() => invoices.byNumber().descending().first(100));

/** Two sums and a count that are kept right with each write. */
export const totals = query()
  .route(Http.get("/api/totals"))
  .can(Invoices.read)
  .handle(async () => {
    const { open, overdue } = invoices.status;
    const late = Number(await invoices.owedPerStatus(overdue));
    return {
      owed: late + Number(await invoices.owedPerStatus(open)),
      overdue: late,
      unpaid: Number(await invoices.countPerStatus(open))
        + Number(await invoices.countPerStatus(overdue)),
    };
  });

export const invoice = query()
  .route(Http.get("/api/invoices/:id"))
  .can(Invoices.read)
  .input({ id: invoices.id })
  .problems(Billing.notFound)
  .handle(async ({ id }, { can }) => {
    const found = await invoices.get(id);
    if (found === null) return Billing.notFound.raise();
    return {
      ...found,
      payments: await payments.byInvoice(id).first(100),
      mayVoid: can(Invoices.void),
    };
  });

/** Two people who write one at the same moment never get the same number. */
export const createInvoice = mutation()
  .route(Http.post("/api/invoices"))
  .can(Invoices.write)
  .limit(Limit.perUser(30).perMinute())
  .input({
    id: invoices.id,
    customer: invoices.customer,
    email: invoices.email,
    lines: invoices.lines,
    dueOn: invoices.dueOn,
  })
  .handle(async (input) => {
    // The page chose the id, so a second press changes nothing.
    if ((await invoices.get(input.id)) !== null) return { id: input.id };

    const last = await invoices.byNumber().descending().firstRow();
    const cents = input.lines.reduce((sum, line) => sum + line.cents, 0);
    await invoices.insert({
      ...input,
      number: (last?.number ?? 0) + 1,
      cents,
      owed: cents,
    });
    return { id: input.id };
  });

export const voidInvoice = mutation()
  .route(Http.post("/api/invoices/:id/void"))
  .can(Invoices.void)
  .input({ id: invoices.id })
  .problems(Billing.notFound, Billing.hasPayments)
  .handle(async ({ id }) => {
    const found = await invoices.get(id);
    if (found === null) return Billing.notFound.raise();
    if (found.owed < found.cents) return Billing.hasPayments.raise();
    await invoices.update(id, { status: invoices.status.void, owed: 0 });
  });
