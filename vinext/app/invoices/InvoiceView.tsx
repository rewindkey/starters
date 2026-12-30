"use client";
import type { Id } from "@rewindkey/sdk";
import "../browser";
import { day, euro } from "../format";
import { invoice } from "./invoices";
import { PaymentForm } from "./PaymentForm";
import { Status } from "./Status";
import { VoidButton } from "./VoidButton";

const receipts: Record<string, string> = {
  waiting: "Receipt on its way", logged: "Receipt in the log", sent: "Receipt sent",
};

export function InvoiceView({ id }: { id: Id<"invoices"> }) {
  const { data, problem, error } = invoice.use({ id });
  if (problem) return <p role="alert">{problem.message}.</p>;
  if (error) return <p role="alert">Could not load the invoice.</p>;
  if (!data) return <p>Loading</p>;

  const { number, customer, email, lines, cents, owed, dueOn, payments } = data;
  const untouched = owed === cents;
  return (
    <>
      <div className="title">
        <h1>{customer}</h1>
        <Status of={String(data.status)} />
      </div>
      <p className="soft">Invoice {number} to {email}, due {day(dueOn)}</p>

      <ul className="card rows">
        {lines.map(({ title, cents }, i) => (
          <li key={i}>{title}<span className="amount">{euro(cents)}</span></li>
        ))}
        <li><b>Total</b><b className="amount">{euro(cents)}</b></li>
      </ul>

      {(owed > 0 || payments.length > 0) && <h2>Payments</h2>}
      {payments.length > 0 && (
        <ul className="card rows">
          {payments.map(({ id, cents, createdAt, receipt }) => (
            <li key={id}>
              <span>{day(createdAt)}<small>{receipts[String(receipt)]}</small></span>
              <span className="amount">{euro(cents)}</span>
            </li>
          ))}
        </ul>
      )}
      {owed > 0 && <PaymentForm key={owed} invoice={id} owed={owed} />}
      {owed > 0 && untouched && data.mayVoid && <VoidButton id={id} />}
    </>
  );
}
