import { Http, Timestamp, query, signedIn, t } from "@rewindkey/sdk";
import { invoices, payments } from "../invoices/tables";
import { utcWeek } from "../invoices/money";
import { invoiceSummary } from "../invoices/invoiceSummary";

// Keep currencies separate. The indexes cover the whole company,
// even when the home page shows only the latest hundred invoices.
export const collections = query().route(Http.get("/v1/collections/:currency"))
  .can(signedIn).input({ currency: t.text().min(3).max(3) })
  .handle(async ({ currency }) => {
    const outstanding = await invoices.outstandingPerCurrency(currency);
    const largest = await invoices.byBalance(currency).descending().first(5);
    const week = utcWeek(Timestamp.now().toEpochMillis());
    const weekly = await payments.byWeek(currency, week).descending().first(5);
    return {
      outstanding: outstanding.toString(),
      largest: largest.filter(row => row.balance > 0n).map((row, index) => ({
        id: row.id, customer: row.customerName, rank: index + 1, amount: Number(row.balance),
      })),
      weekly: weekly.map((row, index) => ({
        id: row.invoice, paymentId: row.id, rank: index + 1, amount: Number(row.minor),
      })),
    };
  });

export const dueNext = query().can(signedIn).handle(async () => {
  const overdue = await invoices.byStatusDue(invoices.status.overdue).first(10);
  const open = await invoices.byStatusDue(invoices.status.open).first(10);
  return [...overdue, ...open].sort((a, b) => Number(a.dueAt.toEpochMillis() - b.dueAt.toEpochMillis()))
    .slice(0, 10).map(invoiceSummary);
});
