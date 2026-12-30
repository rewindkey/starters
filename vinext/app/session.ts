import { context } from "@rewindkey/sdk/page";
import { redirect } from "next/navigation";

/** The person who is signed in, or the way to the sign-in page. */
export function requireSignIn() {
  const { me } = context();
  if (me === undefined) redirect("/sign-in");
  return me;
}
