import { layer, query, type Id } from "@rewindkey/sdk";
import { Invoicing } from "../problems";
import { invoices } from "../tables";

const findInvoice = query()
  .input({ id: invoices.id })
  .handle(({ id }) => invoices.get(id));

// Read in the caller's transaction. A missing invoice stops the
// call here, so every handler receives a real invoice.
export const withInvoice = layer(async (_, { id }: { id: Id<typeof invoices> }) => {
  const invoice = await findInvoice.run({ id });
  if (!invoice) return Invoicing.notFound();
  return { invoice };
});
