import { Http, Limit, after, mutation } from "@rewindkey/sdk";
import { Invoices } from "../access";
import { Billing } from "./problems";
import { sendReceipt } from "./receipt";
import { invoices, payments } from "./table";

/** One transaction: the payment, what is left to pay and the receipt, or nothing. */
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
