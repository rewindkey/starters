"use client";
import { PlainDate } from "@rewindkey/sdk";
import { invalid } from "@rewindkey/sdk/client";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import "../browser";
import { toCents } from "../format";
import { createInvoice } from "./invoices";
import { invoices } from "./table";

export function NewInvoice({ dueOn }: { dueOn: string }) {
  const router = useRouter();
  const [id] = useState(() => invoices.newId());
  const [lines, setLines] = useState(1);
  const [message, setMessage] = useState("");
  const { run, pending } = createInvoice.use();

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const prices = form.getAll("price");
    setMessage("");
    const made = await run({
      id,
      customer: String(form.get("customer")),
      email: String(form.get("email")),
      dueOn: PlainDate.parse(String(form.get("dueOn"))),
      lines: form.getAll("title").map((title, i) => ({
        title: String(title),
        cents: toCents(String(prices[i])),
      })),
    })
      .on(invalid, ({ fields }) =>
        setMessage(Object.values(fields)[0] ?? "Check the form."))
      .otherwise((reason) => setMessage(reason.message));
    if (made !== undefined) router.push(`/invoices/${made.id}`);
  }

  return (
    <form className="card stack" onSubmit={create}>
      <label>Customer<input name="customer" maxLength={80} required /></label>
      <label>Email<input name="email" type="email" required /></label>
      <label>Due<input name="dueOn" type="date" defaultValue={dueOn} required /></label>
      <fieldset>
        <legend>What for</legend>
        {Array.from({ length: lines }, (_, i) => (
          <div className="item" key={i}>
            <input name="title" aria-label="Title" placeholder="Title" maxLength={120} required />
            <input
              name="price" aria-label="Price in euros" placeholder="Price"
              type="number" step="0.01" min="0.01" required
            />
          </div>
        ))}
        <button
          type="button" className="quiet"
          disabled={lines === 20} onClick={() => setLines(lines + 1)}
        >
          Add a line
        </button>
      </fieldset>
      {message && <p role="alert">{message}</p>}
      <button disabled={pending}>Create invoice</button>
    </form>
  );
}
