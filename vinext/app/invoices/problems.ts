import { problems, t } from "@rewindkey/sdk";

export const Billing = problems("billing", {
  notFound: { message: "There is no such invoice", status: 404 },
  tooMuch: {
    message: "That is more than is owed",
    status: 409,
    params: { owed: t.int32() },
  },
  closed: { message: "This invoice is paid or void", status: 409 },
  hasPayments: {
    message: "An invoice with a payment cannot be voided",
    status: 409,
  },
});
