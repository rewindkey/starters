import type { ReactNode } from "react";
import "./globals.css";
import { SignOut } from "./SignOut";

export const metadata = { title: "Invoices" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header>
          <div>
            <a className="brand" href="/">Invoices</a>
            <a href="/collections">Collections</a>
            <SignOut />
          </div>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
