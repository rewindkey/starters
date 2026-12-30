import { Timestamp, every, mutation } from "@rewindkey/sdk";
import { invoices } from "./table";

/** Every night, in each company: what was due by yesterday is overdue. */
export const markOverdue = mutation()
  .schedule(every.day().at(4, 0).perTenant())
  .handle(async (_input, { log }) => {
    const { open, overdue } = invoices.status;
    const today = Timestamp.now().toPlainDate();
    const late = await invoices.byStatus(open).dueBefore(today).first(50);
    for (const { id } of late) await invoices.update(id, { status: overdue });
    log.info(`${late.length} invoices are overdue`);
  });
