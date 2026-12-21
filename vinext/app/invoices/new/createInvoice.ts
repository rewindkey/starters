import { Http, Money, Timestamp, mutation, t } from "@rewindkey/sdk";
import { Invoices } from "../access";
import { writeLimit } from "../writeLimit";
import { invoiceSummary } from "../invoiceSummary";
import { totalOf } from "../money";
import { Invoicing } from "../problems";
import { customers, invoices } from "../tables";

// The invoice and its lines are one row. The total is worked out here from the lines, so a client
// can never send one that disagrees with them.
export const createInvoice = mutation()
  .route(Http.post("/v1/invoices"))
  .can(Invoices.create)
  .limit(writeLimit)
  .input({
    id: invoices.id,
    customerId: customers.id,
    currency: t.text().min(3).max(3),
    // When payment is due, in milliseconds since the Unix epoch.
    dueAt: t.int64(),
    lines: t
      .array(
        t.object({
          description: t.text().min(1).max(200),
          quantity: t.int32().min(1).max(10_000),
          // Minor units: 1250 is 12.50.
          unitPrice: t.int32().min(0).max(10_000_000),
        }),
      )
      .min(1)
      .max(50),
  })
  .problems(Invoicing.noCustomer)
  .handle(async (input) => {
    const existing = await invoices.get(input.id);
    if (existing !== null) return invoiceSummary(existing);
    const customer = (await customers.get(input.customerId)) ?? Invoicing.noCustomer.raise();
    const lines = input.lines.map((l) => ({
      description: l.description,
      quantity: l.quantity,
      unitPrice: Money.of(l.unitPrice, input.currency),
    }));
    const total = Money.of(totalOf(input.lines), input.currency);
    const row = await invoices.insert({
      id: input.id,
      customer: customer.id,
      customerName: customer.title,
      customerKey: customer.title.trim().toLowerCase(),
      total, currency: total.currency, balance: total.minor,
      dueAt: Timestamp.fromEpochMillis(input.dueAt),
      lines,
    });
    return invoiceSummary(row);
  });
