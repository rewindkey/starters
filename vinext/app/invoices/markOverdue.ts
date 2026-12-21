import { Timestamp, every, mutation } from "@rewindkey/sdk";
import { invoices } from "./tables";

// Once a day, for every company: open invoices past their due date become overdue.
export const markOverdue = mutation()
  .schedule(every.day().at(4, 0).perTenant())
  .handle(async (_input, { log }) => {
    let changed = 0;
    for await (const row of invoices.byStatusDue(invoices.status.open).dueBefore(Timestamp.now())) {
      await invoices.update(row.id, { status: invoices.status.overdue });
      changed += 1;
    }
    log.info(`${changed} invoices became overdue`);
  });
