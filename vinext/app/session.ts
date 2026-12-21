import { context } from "@rewindkey/sdk/page";
import { redirect } from "next/navigation";

/** The signed-in person, or a redirect to the sign-in page. */
export function requireSignIn() {
  const { me } = context();
  if (me === undefined) redirect("/sign-in");
  return me;
}
