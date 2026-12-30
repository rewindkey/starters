"use client";
import type { Id } from "@rewindkey/sdk";
import { useState } from "react";
import "../browser";
import { voidInvoice } from "./invoices";

export function VoidButton({ id }: { id: Id<"invoices"> }) {
  const { run, pending } = voidInvoice.use();
  const [message, setMessage] = useState("");
  return (
    <>
      <button
        className="quiet"
        disabled={pending}
        onClick={() => run({ id }).otherwise((reason) => setMessage(reason.message))}
      >
        Void this invoice
      </button>
      {message && <p role="alert">{message}</p>}
    </>
  );
}
