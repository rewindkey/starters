// The receipt a payment sends. It is declared with `after(...)` in the payment's mutation, so it
// exists only for a payment that committed, and it runs after the commit, at least once.
import { action, t } from "@rewindkey/sdk";

// Where receipts go. The host must be the one rewindkey.toml binds RECEIPT_WEBHOOK_KEY to.
const RECEIPTS_URL = "https://hooks.example.com/receipts";

export const sendReceipt = action()
  .input({ invoiceId: t.text(), paymentId: t.text(), amount: t.int32(), currency: t.text() })
  .handle(async (receipt, { fetch, secret, log, id }) => {
    // Without the key the action only logs, so a new deployment works before anything is set up.
    const key = await secret("RECEIPT_WEBHOOK_KEY").catch(() => null);
    if (key === null) return log.info(`no RECEIPT_WEBHOOK_KEY: receipt ${id} not sent`);
    // The delivery id is the same on every attempt, so the receiver can drop a repeat.
    const reply = await fetch(RECEIPTS_URL, {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "idempotency-key": id },
      json: receipt,
    });
    if (!reply.ok) throw new Error(`the receipt service answered ${reply.status}`);
  });
