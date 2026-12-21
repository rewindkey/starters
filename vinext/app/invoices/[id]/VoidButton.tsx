"use client";
import type { Id } from "@rewindkey/sdk";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { voidInvoice } from "./invoice";
import type { invoices } from "../tables";
import "../../browser";

export function VoidButton({ invoiceId }: { invoiceId: Id<typeof invoices> }) {
  const router = useRouter();
  const [error, setError] = useState("");
  return (
    <>
      <button
        className="danger"
        onClick={async () => {
          const done = await voidInvoice({ id: invoiceId })
            .otherwise((reason) => setError(reason.message));
          if (done !== undefined) router.refresh();
        }}
      >
        Void invoice
      </button>
      {error !== "" && <p className="error">{error}</p>}
    </>
  );
}
