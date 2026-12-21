# __APP__

A small invoicing app, full stack in TypeScript: pages, server functions, typed tables, sign-in and receipts. This repository was started from the web; every file here is yours to change.

## Where to start

Each screen lives next to the queries and mutations it calls. The SDK discovers the exported
functions during the build. The pages call them in process and the browser uses typed requests.

| Feature | Files |
|---|---|
| Invoice list | `app/page.tsx` renders the rows from `app/invoices/listInvoices.ts`. |
| New invoice | `app/invoices/new/` holds the form, customer lookup and invoice creation. |
| Invoice details | `app/invoices/[id]/` holds the page, payment form, receipt action and void button. |
| Invoice rules | `app/invoices/` holds the tables, permissions, money helpers and daily overdue check. |
| Sign-in | `app/sign-in/` holds the form. `app/session.ts` checks the current session. |

## Try the workflow

1. Create two invoices for the same customer. Search the home page by full customer name, ignoring case. The search index covers invoices older than the latest 100.
2. Open **Collections**. The first two lists use the selected currency. The total comes from a sum index, the five largest balances from a descending index and the weekly leaderboard from a payment index grouped by currency and UTC week. Weeks start on Monday. The next ten due dates span all currencies.
3. Record a partial payment and return to Collections. The invoice moves down the ranking as its balance falls. Paying in full or voiding removes it from the outstanding list.
4. Add a follow-up note on an invoice. The server takes the author from the session. The last 20 notes are shared with the company.

The query in `app/invoices/[id]/withInvoice.ts` runs in the caller's transaction. The layer returns `invoicing.notFound` or provides the invoice to the handler. Each operation still declares its own permissions and problems. The API accepts payments in cents and the form accepts decimal text. Retrying an identical payment is safe. Reusing its ID with a different amount or invoice returns HTTP 409.

## Optional SDK examples

The files under `examples/` are typechecked. The SDK scans only `app/` for deployment, as configured in `package.json`.

`examples/indexes.ts` shows native token search, rank and weekly leaderboards for platforms with `search-text` and `search-rank` enabled. The invoice app works without those features.

`examples/room.ts` shows a separate eight-person World with shared ready states and rate-limited events. Type checking includes the example. The invoice app does not import it or start a room.

## What it does

People sign up with an email and a password and each gets a company of their own: a database only they reach. Every amount is money: a whole number of minor units (cents) and its currency, never a float.

Recording a payment is one transaction: the payment, the invoice's new paid amount and status, and the receipt declared with `after(...)`, which runs once the transaction has committed. Paying more than is owed is refused with the problem `invoicing.overpayment`, which the form shows in words. Every write takes an id the page chose, so sending the same request twice changes nothing the second time, and writes are limited per person. A daily schedule marks open invoices past their due date as overdue.

Everything needs a signed-in person, and each person works in a company of their own, which they own. `app/invoices/access.ts` declares who may do what: members you invite can create invoices and take payments; only the owner can void.

See `app/collections/collections.ts` for the indexed reads and `app/invoices/markOverdue.ts` for the daily schedule.

## Receipts

The `sendReceipt` action posts to your receiving service. Until you set it up it only writes a line to the log, so the first deploy works as it is. To turn it on, set the host your service lives on under `[secrets.RECEIPT_WEBHOOK_KEY]` in `rewindkey.toml` (and `RECEIPTS_URL` in `app/invoices/[id]/receipts.ts`), then give the key:

```
rewindkey secret set RECEIPT_WEBHOOK_KEY
```

The key is sent only to that host and your code never holds it.

## How it deploys

A push to `__PRODUCTION_BRANCH__` deploys Production at `https://__APP__.rewindkey.app`. A branch named `preview/<name>` gets its own preview. You do not run a deploy command: the workflow in `.github/workflows/` does it, once you have allowed it in the dashboard.

## Going on

Ask your agent to start a branch and build on this, or try changes yourself: `npm install`, then `rewindkey dev` on a preview branch. `npm test` runs the helpers' tests.
