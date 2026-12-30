import { requireSignIn } from "../session";
import { Invite } from "./Invite";

export default function TeamPage() {
  requireSignIn();
  return (
    <>
      <h1>Team</h1>
      <p className="soft">
        Everybody in a company sees the same invoices and can take payments.
        Only the owner can void an invoice or invite somebody.
      </p>
      <Invite />
    </>
  );
}
