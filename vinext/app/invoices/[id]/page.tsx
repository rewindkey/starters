import { FollowUp } from "./FollowUp";
import type { Id } from "@rewindkey/sdk";
import { notFound } from "next/navigation";
import { invoice } from "./invoice";
import { formatMoney } from "../money";
import { payments, type invoices } from "../tables";
import { requireSignIn } from "../../session";
import { PaymentForm } from "./PaymentForm";
import { VoidButton } from "./VoidButton";

export const dynamic = "force-dynamic";

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  requireSignIn();
  const { id } = await params;
  // A function that can fail with a problem answers with a result, not just a value.
  const result = await invoice({ id: id as Id<typeof invoices> });
  if (!result.ok) notFound();
  const i = result.value;
  const owed = i.total - i.paid;
  return (
    <>
      <div className="bar">
        <h1>{i.customerName}</h1>
        <span className={`badge ${i.status}`}>{i.status}</span>
      </div>
      <table>
        <thead>
          <tr><th>Description</th><th className="num">Qty</th><th className="num">Price</th><th className="num">Amount</th></tr>
        </thead>
        <tbody>
          {i.lines.map((l, n) => (
            <tr key={n}>
              <td>{l.description}</td>
              <td className="num">{l.quantity}</td>
              <td className="num">{formatMoney(l.unitPrice, i.currency)}</td>
              <td className="num">{formatMoney(l.quantity * l.unitPrice, i.currency)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="total">Total {formatMoney(i.total, i.currency)} · Paid {formatMoney(i.paid, i.currency)} · Owed {formatMoney(owed, i.currency)}</p>

      <h2>Payments</h2>
      {i.payments.length === 0 ? <p className="muted">No payments yet.</p> : (
        <ul>{i.payments.map((p) => <li key={p.id}>{formatMoney(p.amount, i.currency)}</li>)}</ul>
      )}
      {i.status !== "void" && owed > 0 && <PaymentForm invoiceId={i.id} paymentId={payments.newId()} currency={i.currency} />}
      {i.status !== "void" && i.paid === 0 && <p><VoidButton invoiceId={i.id} /></p>}
      <FollowUp id={i.id} />
    </>
  );
}
