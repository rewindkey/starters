"use client";
import { auth } from "@rewindkey/sdk/client";
import "../browser";

export function SignOut() {
  async function leave() {
    await auth.signOut().otherwise((reason) => alert(reason.message));
    location.assign("/sign-in");
  }
  return <button className="link" onClick={leave}>Sign out</button>;
}
