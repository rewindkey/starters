import { Timestamp, mutation } from "@rewindkey/sdk";
import { Invoices } from "../access";
import { invoices } from "./table";

/** Three invoices to try the app with. Delete this file when you have your own. */
export const addExamples = mutation()
  .can(Invoices.write)
  .handle(async () => {
    if ((await invoices.byNumber().firstRow()) !== null) return;

    const today = Timestamp.now().toPlainDate();
    const { open, overdue } = invoices.status;
    const examples = [
      { customer: "Café Nord", title: "Roof repair", cents: 94_000, days: -6 },
      { customer: "Acme Ltd", title: "New lighting", cents: 26_000, days: 9 },
      { customer: "Fernley", title: "Window frames", cents: 81_500, days: 21 },
    ];
    for (const [i, { customer, title, cents, days }] of examples.entries()) {
      await invoices.insert({
        id: invoices.newId(),
        number: i + 1,
        customer,
        email: "customer@example.com",
        lines: [{ title, cents }],
        cents,
        owed: cents,
        status: days < 0 ? overdue : open,
        dueOn: today.addDays(days),
      });
    }
  });
