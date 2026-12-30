"use client";
import { Auth, auth } from "@rewindkey/sdk/client";
import { useState } from "react";
import "../browser";
import { SignIn } from "../sign-in/SignIn";

/** An invitation needs an account, so the page asks for that first. */
export function Join({ signedIn }: { signedIn: boolean }) {
  const [message, setMessage] = useState("");

  async function join() {
    const token = new URLSearchParams(location.hash.slice(1)).get("t") ?? "";
    const joined = await auth.invites.accept({ token })
      .on(Auth.inviteExpired, () => setMessage("This invitation is too old."))
      .on(Auth.inviteInvalid, () => setMessage("This invitation is used up."))
      .otherwise((reason) => setMessage(reason.message));
    if (joined === undefined) return;
    const moved = await auth.switchTenant({ tenant: joined.tenant.id })
      .otherwise((reason) => setMessage(reason.message));
    if (moved !== undefined) location.assign("/");
  }

  if (!signedIn) return <SignIn done={() => location.reload()} />;
  return (
    <div className="card stack narrow">
      <h1>You are invited</h1>
      <p>Join the company to see its invoices.</p>
      {message && <p role="alert">{message}</p>}
      <button onClick={join}>Join</button>
    </div>
  );
}
