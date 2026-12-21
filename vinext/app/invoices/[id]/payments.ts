import { Http, Money, Timestamp, after, mutation, t, type Id, type TableRow } from "@rewindkey/sdk";
import { Invoices } from "../access";
import { writeLimit } from "../writeLimit";
import { invoiceSummary } from "../invoiceSummary";
import { parseMinor, statusAfter, utcWeek } from "../money";
import { Invoicing } from "../problems";
import { invoices, payments } from "../tables";
import { withInvoice } from "./withInvoice";
import { sendReceipt } from "./receipts";

type Payment = { paymentId: Id<typeof payments>; amount: number };

// Check retries before the balance. A successful first attempt may
// already have closed the invoice.
async function applyPayment(
  { paymentId, amount: minor }: Payment,
  { invoice }: { invoice: TableRow<typeof invoices> },
) {
  const previous = await payments.get(paymentId);
  if (previous) {
    if (previous.invoice !== invoice.id || Number(previous.amount.minor) !== minor) {
      Invoicing.paymentConflict.raise();
    }
    return invoiceSummary(invoice);
  }

  if (invoice.status === invoices.status.void) Invoicing.isVoid.raise();
  const remaining = Number(invoice.total.minor - invoice.paid.minor);
  if (minor > remaining) Invoicing.overpayment.raise({ amount: minor, remaining });
  const amount = Money.of(minor, invoice.total.currency);
  const paid = invoice.paid.plus(amount);
  const status = statusAfter(Number(invoice.total.minor), Number(paid.minor), String(invoice.status));
  await payments.insert({
    id: paymentId, invoice: invoice.id, amount,
    currency: amount.currency, week: utcWeek(Timestamp.now().toEpochMillis()), minor: amount.minor,
  });
  const updated = await invoices.update(invoice.id, {
    paid, balance: invoice.total.minor - paid.minor, status: invoices.status.parse(status),
  });
  // Declared here, run after the commit: no receipt for a payment that was rolled back.
  await after(sendReceipt, {
    invoiceId: invoice.id,
    paymentId,
    amount: minor,
    currency: invoice.total.currency,
  });
  return invoiceSummary(updated ?? invoice);
}

export const recordPayment = mutation()
  .route(Http.post("/v1/invoices/:id/payments"))
  .can(Invoices.pay).limit(writeLimit).use(withInvoice)
  .input({ id: invoices.id, paymentId: payments.id, amount: t.int32().min(1).max(1_000_000_000) })
  .problems(Invoicing.notFound, Invoicing.isVoid, Invoicing.paymentConflict, Invoicing.overpayment)
  .handle(applyPayment);

// The action of the invoice page's payment form: private to the app, so it takes what a form
// posts (the amount as typed, "12.50") and works with script off and on, through the same rules.
export const payInvoice = mutation()
  .can(Invoices.pay).limit(writeLimit).use(withInvoice)
  .input({ id: invoices.id, paymentId: payments.id, amount: t.text().max(20) })
  .problems(Invoicing.notFound, Invoicing.isVoid, Invoicing.paymentConflict, Invoicing.overpayment, Invoicing.badAmount)
  .handle(async ({ paymentId, amount }, context) => {
    const minor = parseMinor(amount);
    if (minor === null || minor < 1) return Invoicing.badAmount.raise();
    return applyPayment({ paymentId, amount: minor }, context);
  });
