import Link from "next/link";
import { requireSignIn } from "../session";
import { formatMoney } from "../invoices/money";
import { collections, dueNext } from "./collections";

export const dynamic = "force-dynamic";

export default async function CollectionsPage({ searchParams }: { searchParams: Promise<{ currency?: string }> }) {
  requireSignIn();
  const code = (await searchParams).currency;
  const currency = typeof code === "string" && /^[A-Za-z]{3}$/.test(code) ? code.toUpperCase() : "EUR";
  const { outstanding, largest, weekly } = await collections({ currency });
  const queue = await dueNext();
  return (
    <>
      <h1>Collections</h1>
      <form className="row">
        <label>Currency<input name="currency" defaultValue={currency} pattern="[A-Za-z]{3}" size={5} required /></label>
        <button>Show balances</button>
      </form>
      <h2>Outstanding · {formatMoney(BigInt(outstanding), currency)}</h2>
      <p className="muted">Largest balances first</p>
      {largest.length === 0 && <p>No outstanding invoices in {currency}.</p>}
      {largest.map(({ id, rank, customer, amount }) => (
        <p key={id}>#{rank} <Link href={`/invoices/${id}`}>{customer}</Link> · {formatMoney(amount, currency)}</p>
      ))}
      <h2>Largest payments this week</h2>
      {weekly.length === 0 && <p>No payments in {currency} this week.</p>}
      {weekly.map(({ id, paymentId, rank, amount }) => (
        <p key={paymentId}>#{rank} <Link href={`/invoices/${id}`}>{formatMoney(amount, currency)}</Link></p>
      ))}
      <h2>Next due · all currencies</h2>
      {queue.length === 0 && <p>All caught up.</p>}
      {queue.map(({ id, customerName, dueAt, currency, total, paid }) => (
        <p key={id}>{new Date(dueAt).toISOString().slice(0, 10)} · <Link href={`/invoices/${id}`}>{customerName}</Link> · {formatMoney(total - paid, currency)}</p>
      ))}
    </>
  );
}
