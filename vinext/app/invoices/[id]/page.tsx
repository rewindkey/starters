import type { Id } from "@rewindkey/sdk";
import { requireSignIn } from "../../session";
import { InvoiceView } from "../InvoiceView";

export default async function InvoicePage({ params }: {
  params: Promise<{ id: Id<"invoices"> }>;
}) {
  requireSignIn();
  const { id } = await params;
  return <InvoiceView id={id} />;
}
