import type { Id, Money, Timestamp } from "@rewindkey/sdk";
import type { customers, invoices } from "./tables";

// What the pages and API clients see of an invoice: amounts as whole minor units (cents).
export const invoiceSummary = (row: {
  id: Id<typeof invoices>;
  customer: Id<typeof customers>;
  customerName: string;
  status: unknown;
  total: Money;
  paid: Money;
  dueAt: Timestamp;
}) => ({
  id: row.id,
  customerId: row.customer,
  customerName: row.customerName,
  currency: row.total.currency,
  status: String(row.status),
  total: Number(row.total.minor),
  paid: Number(row.paid.minor),
  dueAt: Number(row.dueAt.toEpochMillis()),
});
