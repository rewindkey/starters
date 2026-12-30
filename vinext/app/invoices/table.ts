import { t, table } from "@rewindkey/sdk";

export const invoices = table.tenant(
  "invoices",
  {
    id: t.id(),
    number: t.int32().min(1),
    customer: t.text().min(1).max(80),
    email: t.text().min(3).max(200),
    // Always read with their invoice, so they are part of its row.
    lines: t.array(t.object({
      title: t.text().min(1).max(120),
      cents: t.int32().min(1).max(10_000_000),
    })).min(1).max(20),
    cents: t.int32(),
    // What is left to pay.
    owed: t.int32().min(0),
    status: t.enum("open", "overdue", "paid", "void").default("open"),
    dueOn: t.date(),
    createdAt: t.timestamp().default(t.now),
  },
  (invoice) => ({
    byNumber: t.index(invoice.number),
    byStatus: t.index(invoice.status, invoice.dueOn),
    owedPerStatus: t.sum(invoice.owed).per(invoice.status),
    countPerStatus: t.count().per(invoice.status),
  }),
);

export const payments = table.tenant(
  "payments",
  {
    id: t.id(),
    invoice: t.ref(invoices),
    cents: t.int32().min(1).max(200_000_000),
    receipt: t.enum("waiting", "logged", "sent").default("waiting"),
    createdAt: t.timestamp().default(t.now),
  },
  (payment) => ({
    byInvoice: t.index(payment.invoice, payment.createdAt),
  }),
);
