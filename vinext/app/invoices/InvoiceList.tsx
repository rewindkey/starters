"use client";
import Link from "next/link";
import "../browser";
import { day, euro } from "../format";
import { AddExamples } from "./AddExamples";
import { listInvoices, totals } from "./invoices";
import { Status } from "./Status";

/** Stays current by itself, whoever changes an invoice. */
export function InvoiceList() {
  const { data: list, error } = listInvoices.use();
  const { data: sums } = totals.use();

  if (error) return <p role="alert">Could not load the invoices.</p>;
  if (!list || !sums) return <p>Loading</p>;
  return (
    <>
      <div className="title">
        <h1>Invoices</h1>
        <Link className="button" href="/invoices/new">New invoice</Link>
      </div>
      <dl className="totals">
        <div><dt>Owed to you</dt><dd>{euro(sums.owed)}</dd></div>
        <div><dt>Overdue</dt><dd>{euro(sums.overdue)}</dd></div>
        <div><dt>Unpaid</dt><dd>{sums.unpaid}</dd></div>
      </dl>
      {list.length === 0 && <AddExamples />}
      <ul className="card rows">
        {list.map(({ id, number, customer, dueOn, status, cents }) => (
          <li key={id}>
            <Link href={`/invoices/${id}`}>
              <span><b>{customer}</b><small>No. {number}, due {day(dueOn)}</small></span>
              <Status of={String(status)} />
              <span className="amount">{euro(cents)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
