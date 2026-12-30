"use client";
import type { Id } from "@rewindkey/sdk";
import { type FormEvent, useState } from "react";
import "../browser";
import { euro, toCents } from "../format";
import { recordPayment } from "./payments";
import { Billing } from "./problems";
import { payments } from "./table";

export function PaymentForm({ invoice, owed }: {
  invoice: Id<"invoices">;
  owed: number;
}) {
  // The same id for every press, so one payment is recorded once.
  const [id] = useState(() => payments.newId());
  const [message, setMessage] = useState("");
  const { run, pending } = recordPayment.use();

  async function pay(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setMessage("");
    await run({ id, invoice, cents: toCents(String(form.get("amount"))) })
      .on(Billing.tooMuch, ({ owed }) => setMessage(`Only ${euro(owed)} is owed.`))
      .otherwise((reason) => setMessage(reason.message));
  }

  return (
    <form className="line" onSubmit={pay}>
      <label>
        Amount in euros
        <input
          name="amount" type="number" step="0.01" min="0.01" required
          defaultValue={(owed / 100).toFixed(2)}
        />
      </label>
      <button disabled={pending}>Record payment</button>
      {message && <p role="alert">{message}</p>}
    </form>
  );
}
