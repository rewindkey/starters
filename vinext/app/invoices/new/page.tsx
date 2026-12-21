import { customerList } from "./customers";
import { requireSignIn } from "../../session";
import { NewInvoiceForm } from "./NewInvoiceForm";

export const dynamic = "force-dynamic";

export default async function NewInvoicePage() {
  requireSignIn();
  const list = await customerList();
  return (
    <>
      <div className="bar">
        <h1>New invoice</h1>
      </div>
      <NewInvoiceForm customers={list.map((c) => ({ id: c.id, name: c.name }))} />
    </>
  );
}
