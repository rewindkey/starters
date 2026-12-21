"use client";
import { useRouter } from "next/navigation";
import type { Id } from "@rewindkey/sdk";
import { useState } from "react";
import { Invoicing } from "../problems";
import { createInvoice } from "./createInvoice";
import { addCustomer } from "./customers";
import { formatMoney, parseMinor, totalOf } from "../money";
import { customers as customerTable, invoices } from "../tables";
import "../../browser";

interface Line { description: string; quantity: string; price: string }

const blank: Line = { description: "", quantity: "1", price: "" };
const NEW = "new";
type CustomerId = Id<typeof customerTable>;

export function NewInvoiceForm({ customers }: { customers: { id: CustomerId; name: string }[] }) {
  const router = useRouter();
  const [customer, setCustomer] = useState<CustomerId | typeof NEW>(customers[0]?.id ?? NEW);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [due, setDue] = useState(() => new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10));
  const [lines, setLines] = useState<Line[]>([blank]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const parsed = lines.map((l) => ({ description: l.description, quantity: Number(l.quantity), unitPrice: parseMinor(l.price) }));
  const valid = parsed.every((l) => l.description !== "" && Number.isInteger(l.quantity) && l.quantity > 0 && l.unitPrice !== null);
  const total = valid ? totalOf(parsed.map((l) => ({ quantity: l.quantity, unitPrice: l.unitPrice ?? 0 }))) : 0;

  const update = (index: number, change: Partial<Line>) => setLines(lines.map((l, i) => (i === index ? { ...l, ...change } : l)));

  async function submit() {
    setBusy(true);
    setError("");
    // Both ids are chosen here, so pressing the button twice cannot create two of anything.
    const customerId = customer === NEW ? customerTable.newId() : customer;
    if (customer === NEW) await addCustomer({ id: customerId, name, email }).otherwise((r) => setError(r.message));
    const made = await createInvoice({
      id: invoices.newId(),
      customerId,
      currency: "EUR",
      dueAt: BigInt(new Date(due).getTime()),
      lines: parsed.map((l) => ({ description: l.description, quantity: l.quantity, unitPrice: l.unitPrice ?? 0 })),
    })
      .on(Invoicing.noCustomer, () => setError("Choose a customer."))
      .otherwise((r) => setError(r.message));
    setBusy(false);
    if (made !== undefined) router.push(`/invoices/${made.id}`);
  }

  return (
    <form
      className="card"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <div className="stack">
        <label>
          Customer
          <select value={customer} onChange={(e) => setCustomer(e.target.value as CustomerId | typeof NEW)}>
            {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            <option value={NEW}>New customer…</option>
          </select>
        </label>
        {customer === NEW && (
          <>
            <label>Name<input value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} /></label>
            <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
          </>
        )}
        <label>Due date<input type="date" value={due} onChange={(e) => setDue(e.target.value)} required /></label>
      </div>

      <h2>Lines</h2>
      <div className="lines">
        {lines.map((line, i) => (
          <div className="line" key={i}>
            <input placeholder="Description" value={line.description} onChange={(e) => update(i, { description: e.target.value })} required maxLength={200} />
            <input placeholder="Qty" inputMode="numeric" value={line.quantity} onChange={(e) => update(i, { quantity: e.target.value })} required />
            <input placeholder="Price" inputMode="decimal" value={line.price} onChange={(e) => update(i, { price: e.target.value })} required />
          </div>
        ))}
      </div>
      <p>
        <button type="button" className="secondary" onClick={() => setLines([...lines, blank])} disabled={lines.length >= 50}>Add a line</button>
      </p>
      <p className="total">Total {formatMoney(total, "EUR")}</p>
      {error !== "" && <p className="error">{error}</p>}
      <button type="submit" disabled={busy || !valid || (customer === NEW && (name === "" || email === ""))}>Create invoice</button>
    </form>
  );
}
