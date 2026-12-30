# __APP__

An invoicing app. People sign up, and each gets a company with a database of its own. They write
invoices, take payments and invite others. Every file here is yours to change.

## The first ten minutes

```sh
npm install
rewindkey deploy
```

1. Open `https://__APP__.rewindkey.app`, sign up and press **Add three examples**.
2. Open the list in a second window. Record a payment in the first one. The second one changes by
   itself.
3. Look at the payment. **Receipt on its way** turns into **Receipt in the log**: that is background
   work, done after the payment was saved. `rewindkey logs --since 5m` shows it.
4. Under **Team**, make a link and open it in a private window. Sign up there as somebody else.
   You both see the same invoices now, and only you can void one.
5. Change something in `app/invoices/InvoiceList.tsx` and deploy again. `rewindkey rollback 1` puts
   the first version back.

## Where things are

Each feature has one folder, with its table, its functions and its components side by side.

```
app/
  access.ts            who may do what
  browser.ts           where calls from the browser go
  format.ts            amounts and dates
  session.ts           who is asking
  page.tsx             the list, at /
  invoices/
    table.ts           invoices and payments
    problems.ts        what can go wrong
    invoices.ts        list, sums, one, create, void
    payments.ts        record a payment
    receipt.ts         mail the receipt, in the background
    nightly.ts         every night: what is overdue
    examples.ts        the three examples
    InvoiceList.tsx    a live list
    ...
  team/                invite somebody
  join/                behind the link of an invitation
  sign-in/
rewindkey.toml         the app's name, sign-in, secrets
```

`npm run typecheck` checks the types and `npm test` runs the tests.

## Mail the receipts

Receipts go to the log until the app has a key for [Resend](https://resend.com). Put an address of
your own domain into `FROM` in `app/invoices/receipt.ts`, deploy, and set the key:

```sh
rewindkey secret set MAIL_KEY
```

The key goes to `api.resend.com` and nowhere else. Your code never sees it. For another mail
service, change the host in `rewindkey.toml` and the address in `receipt.ts`.

## Try a change first

```sh
git init -b __PRODUCTION_BRANCH__ && git add . && git commit -m "Start"
git switch -c preview/my-change
rewindkey dev
```

`dev` deploys to a development copy of your own each time you save, and shows the page at
`http://localhost:5173`. In a git repository the branch says where a deploy goes:
`__PRODUCTION_BRANCH__` is production, `preview/<name>` is a preview.

## Undo a mistake in the data

```sh
rewindkey tenant list
rewindkey writes <tenant> --since 30m
rewindkey tenant restore <tenant> --to <time in UTC> --wait
```

A tenant is one company. The restore puts this one back to a moment of the last hour. All others
stay as they are.

## Go on

- [Tables](https://rewindkey.com/docs/data), [functions](https://rewindkey.com/docs/functions) and
  [pages](https://rewindkey.com/docs/pages)
- [Check email addresses](https://rewindkey.com/docs/auth#mail) before real people sign up
- [Deploy from GitHub](https://rewindkey.com/docs/github)
