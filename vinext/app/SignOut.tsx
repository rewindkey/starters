"use client";
import { auth } from "@rewindkey/sdk/client";
import { usePathname } from "next/navigation";
import "./browser";

export function SignOut() {
  // The sign-in page is the one page nobody is signed in on.
  if (usePathname() === "/sign-in") return null;
  return (
    <button
      className="secondary"
      onClick={async () => {
        await auth.signOut().otherwise(() => {});
        location.assign("/sign-in");
      }}
    >
      Sign out
    </button>
  );
}
