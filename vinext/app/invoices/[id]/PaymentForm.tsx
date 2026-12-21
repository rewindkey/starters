"use client";
import type { Id } from "@rewindkey/sdk";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { payInvoice } from "./payments";
import { formatMoney } from "../money";
import { Invoicing } from "../problems";
import type { invoices, payments } from "../tables";
import "../../browser";

function Submit() {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending}>Record payment</button>;
}

// The form posts to the app's own function, so it records the payment with script off too (the page
// comes back with the problem at the amount). The payment id is chosen by the page, so a retry after
// a lost answer records one payment.
export function PaymentForm({ invoiceId, paymentId, currency }: { invoiceId: Id<typeof invoices>; paymentId: Id<typeof payments>; currency: string }) {
  const [last, act] = useActionState(payInvoice, undefined);
  const form = payInvoice.useForm();
  const problem = last?.problem ?? form.problem;
  const typed = last?.fields?.["amount"] ?? form.fields["amount"] ?? "";
  return (
    <form className="row" action={act}>
      <input type="hidden" name="id" value={invoiceId} />
      <input type="hidden" name="paymentId" value={paymentId} />
      <label>Record a payment<input name="amount" inputMode="decimal" placeholder="0.00" defaultValue={typed} required /></label>
      <Submit />
      {problem !== undefined && (
        <p className="error" data-field={problem.field}>
          {problem.code === Invoicing.overpayment.code
            ? `That is more than is owed: ${formatMoney(Number((problem.params as { remaining: number }).remaining), currency)} left.`
            : problem.message}
        </p>
      )}
    </form>
  );
}
