import { Timestamp } from "@rewindkey/sdk";
import { requireSignIn } from "../../session";
import { NewInvoice } from "../NewInvoice";

export default function NewInvoicePage() {
  requireSignIn();
  const inTwoWeeks = Timestamp.now().toPlainDate().addDays(14);
  return <><h1>New invoice</h1><NewInvoice dueOn={String(inTwoWeeks)} /></>;
}
