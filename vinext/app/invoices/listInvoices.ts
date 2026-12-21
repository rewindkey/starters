import { Http, query, signedIn, t } from "@rewindkey/sdk";
import { invoiceSummary } from "./invoiceSummary";
import { invoices } from "./tables";

export const invoiceList = query()
  .route(Http.get("/v1/invoices"))
  .can(signedIn)
  .handle(async () => {
    const rows = await invoices.byCreatedAt().descending().first(100);
    return rows.map(invoiceSummary);
  });

export const searchInvoices = query().route(Http.get("/v1/search"))
  .can(signedIn).input({ words: t.text().min(1).max(120) })
  .handle(async ({ words }) => {
    const rows = await invoices.byCustomer(words.trim().toLowerCase()).descending().first(50);
    return rows.map(invoiceSummary);
  });
