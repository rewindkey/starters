import Link from "next/link";
import { invoiceList, searchInvoices } from "./invoices/listInvoices";
import { formatMoney } from "./invoices/money";
import { requireSignIn } from "./session";

// The list changes whenever someone records a payment, so the page is rendered for each request.
export const dynamic = "force-dynamic";

// A server component calls the server functions in process: the same expressions a client writes.
export default async function InvoiceList({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  requireSignIn();
  const q = (await searchParams).q;
  const words = typeof q === "string" ? q.trim().slice(0, 120) : "";
  const list = words ? await searchInvoices({ words }) : await invoiceList();
  return (
    <>
      <div className="bar">
        <h1>Invoices</h1>
        <Link className="button" href="/invoices/new">New invoice</Link>
      </div>
      <form className="row">
        <label>Full customer name<input type="search" name="q" defaultValue={words} maxLength={120} /></label>
        <button>Search</button>
        {words && <Link href="/">Clear</Link>}
      </form>
      {list.length === 0 ? (
        <div className="card empty">{words ? "No matching invoices." : "No invoices yet. Create the first one."}</div>
      ) : (
        <table>
          <thead>
            <tr><th>Customer</th><th>Status</th><th>Due</th><th className="num">Total</th><th className="num">Paid</th></tr>
          </thead>
          <tbody>
            {list.map((i) => (
              <tr key={i.id}>
                <td><Link href={`/invoices/${i.id}`}>{i.customerName}</Link></td>
                <td><span className={`badge ${i.status}`}>{i.status}</span></td>
                <td>{new Date(i.dueAt).toISOString().slice(0, 10)}</td>
                <td className="num">{formatMoney(i.total, i.currency)}</td>
                <td className="num">{formatMoney(i.paid, i.currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
