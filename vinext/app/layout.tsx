import { context } from "@rewindkey/sdk/page";
import Link from "next/link";
import type { ReactNode } from "react";
import { SignOut } from "./sign-in/SignOut";
import "./style.css";

export const metadata = { title: "Invoices" };

export default function Layout({ children }: { children: ReactNode }) {
  const { me } = context();
  return (
    <html lang="en">
      <body>
        <header>
          <Link className="brand" href="/">Invoices</Link>
          {me && <><Link href="/team">Team</Link><SignOut /></>}
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
