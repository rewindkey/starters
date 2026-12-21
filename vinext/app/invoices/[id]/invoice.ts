import { Http, mutation, query, signedIn } from "@rewindkey/sdk";
import { Invoices } from "../access";
import { invoiceSummary } from "../invoiceSummary";
import { Invoicing } from "../problems";
import { invoices, payments } from "../tables";
import { withInvoice } from "./withInvoice";

export const invoice = query()
  .route(Http.get("/v1/invoices/:id"))
  .can(signedIn)
  .use(withInvoice)
  .input({ id: invoices.id })
  .problems(Invoicing.notFound)
  .handle(async ({ id }, { invoice: row }) => {
    const paid = await payments.byInvoice(id).list();
    return {
      ...invoiceSummary(row),
      lines: row.lines.map((l) => ({
        description: l.description,
        quantity: l.quantity,
        unitPrice: Number(l.unitPrice.minor),
      })),
      payments: paid.map((p) => ({ id: p.id, amount: Number(p.amount.minor) })),
    };
  });

// Cancels an invoice nobody has paid. Only the owner holds the permission to void.
export const voidInvoice = mutation()
  .route(Http.post("/v1/invoices/:id/void"))
  .can(Invoices.void)
  .use(withInvoice)
  .input({ id: invoices.id })
  .problems(Invoicing.notFound, Invoicing.hasPayments)
  .handle(async ({ id }, { invoice: row }) => {
    if (!row.paid.isZero()) Invoicing.hasPayments.raise();
    const updated = await invoices.update(id, { status: invoices.status.void, balance: 0n });
    return invoiceSummary(updated ?? row);
  });
