import { context } from "@rewindkey/sdk/page";
import { redirect } from "next/navigation";
import { AuthForm } from "./AuthForm";

export const dynamic = "force-dynamic";

export default function SignInPage() {
  if (context().me !== undefined) redirect("/");
  return <AuthForm />;
}
