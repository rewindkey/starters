import { InvoiceList } from "./invoices/InvoiceList";
import { requireSignIn } from "./session";

export default function HomePage() {
  requireSignIn();
  return <InvoiceList />;
}
