// The app's tables, one declaration each. A table is used directly inside a function: no SQL, no
// string names. Every person's company has its own copy of every `table.tenant`.
import { Money, t, table } from "@rewindkey/sdk";

export const customers = table.tenant(
  "customers",
  {
    id: t.id(),
    title: t.text().min(1).max(120),
    email: t.text().min(3).max(200),
    createdAt: t.timestamp().default(t.now),
  },
  (c) => ({ byTitle: t.index(c.title) }),
);

// The lines live inside their invoice, so one read gives the whole invoice. `total` and `paid` are
// money: an amount and its currency, exact, never a float.
export const invoices = table.tenant(
  "invoices",
  {
    id: t.id(),
    customer: t.ref(customers),
    customerName: t.text(),
    customerKey: t.text(),
    status: t.enum("open", "paid", "overdue", "void").default("open"),
    total: t.money(),
    // Derived in the same write as total, paid or void. Index minor units by currency.
    currency: t.text().min(3).max(3),
    balance: t.int64(),
    paid: t.money().default(Money.zeroOf(t.self.total)),
    dueAt: t.timestamp(),
    createdAt: t.timestamp().default(t.now),
    lines: t
      .array(
        t.object({
          description: t.text().min(1).max(200),
          quantity: t.int32().min(1).max(10_000),
          unitPrice: t.money(),
        }),
      )
      .min(1)
      .max(50),
  },
  (i) => ({
    byCustomer: t.index(i.customerKey, i.createdAt),
    byBalance: t.index(i.currency, i.balance),
    outstandingPerCurrency: t.sum(i.balance).per(i.currency),
    byCreatedAt: t.index(i.createdAt),
    byStatusDue: t.index(i.status, i.dueAt),
  }),
);

// Each payment is its own row, named by the caller, so a payment sent twice is recorded once.
export const payments = table.tenant(
  "payments",
  { id: t.id(), invoice: t.ref(invoices), amount: t.money(), at: t.timestamp().default(t.now),
    currency: t.text().min(3).max(3), week: t.int64(), minor: t.int64() },
  (p) => ({
    byInvoice: t.index(p.invoice, p.at),
    byWeek: t.index(p.currency, p.week, p.minor),
  }),
);

// Notes stay in the company's database. Read newest first per invoice.
export const notes = table.tenant(
  "notes",
  {
    id: t.id(),
    invoice: t.ref(invoices),
    author: t.text(),
    body: t.text().min(1).max(500),
    createdAt: t.timestamp().default(t.now),
  },
  (note) => ({ byInvoice: t.index(note.invoice, note.createdAt) }),
);
