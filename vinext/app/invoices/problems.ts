// What can go wrong, as values the pages and clients can handle. A file of its own, because the
// pages import it and the permissions beside it are server code.
import { problems, t } from "@rewindkey/sdk";

export const Invoicing = problems("invoicing", {
  notFound: { message: "There is no such invoice", status: 404 },
  emptyNote: { message: "Write a note first", status: 422, field: "body" },
  noteConflict: { message: "This note ID is already in use", status: 409 },
  noCustomer: { message: "There is no such customer", status: 404 },
  overpayment: {
    message: "A payment of {amount} is more than the {remaining} still owed",
    status: 409,
    field: "amount",
    params: { amount: t.int32(), remaining: t.int32() },
  },
  badAmount: { message: "Enter an amount such as 12.50", status: 422, field: "amount" },
  paymentConflict: { message: "This payment ID was already used for a different payment", status: 409 },
  isVoid: { message: "This invoice is void", status: 409 },
  hasPayments: { message: "An invoice with payments cannot be voided", status: 409 },
});
