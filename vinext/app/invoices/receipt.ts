import {
  Retry, SecretNotFoundError, action, mutation, query,
} from "@rewindkey/sdk";
import { euro } from "../format";
import { invoices, payments } from "./table";

const FROM = "Invoices <invoices@example.com>";

/** Mails the receipt of a payment. Until MAIL_KEY is set, it goes to the log. */
export const sendReceipt = action()
  .retry(Retry.backoff().max(5))
  .input({ payment: payments.id })
  .handle(async ({ payment }, { fetch, secret, log, id }) => {
    const mail = await receiptOf.run({ payment });
    if (mail === null) return;

    const key = await secret("MAIL_KEY").catch((error) => {
      if (error instanceof SecretNotFoundError) return null;
      throw error;
    });
    if (key === null) {
      log.info(`Receipt: ${mail.text}`);
      await receiptDone.run({ payment, receipt: payments.receipt.logged });
      return;
    }

    const reply = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${key}`,
        // The same on every attempt, so the customer gets one mail.
        "idempotency-key": id,
      },
      json: {
        from: FROM,
        to: mail.to,
        subject: "Thank you for your payment",
        text: mail.text,
      },
    });
    if (!reply.ok) throw new Error(`the mail service answered ${reply.status}`);
    await receiptDone.run({ payment, receipt: payments.receipt.sent });
  });

// No route and no .can(...): only the app's own code can call these.
export const receiptOf = query()
  .input({ payment: payments.id })
  .handle(async ({ payment }) => {
    const paid = await payments.get(payment);
    const invoice = paid && (await invoices.get(paid.invoice));
    if (!invoice) return null;
    return {
      to: invoice.email,
      text: `We received ${euro(paid.cents)} for invoice ${invoice.number}. ${
        invoice.owed === 0 ? "It is paid." : `${euro(invoice.owed)} is left.`}`,
    };
  });

export const receiptDone = mutation()
  .input({ payment: payments.id, receipt: payments.receipt })
  .handle(async ({ payment, receipt }) => {
    await payments.update(payment, { receipt });
  });
