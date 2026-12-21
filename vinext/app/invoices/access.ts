// Who may do what. A permission is a value you gate a function on with `can(...)`; a role is a
// named set of them. The person who signs up owns their company, and the owner holds every
// permission. People you invite get `admin` or `member`.
import { Platform, permissions, roles } from "@rewindkey/sdk";

export const Invoices = permissions("invoices", {
  create: {},
  pay: {},
  followUp: {},
  // Only a built-in role can hold it, and no role below lists it: just the owner may void.
  void: { assignable: false },
});

export const Roles = roles({
  admin: [Invoices.create, Invoices.pay, Invoices.followUp, Platform.members.manage, Platform.invites.create],
  member: [Invoices.create, Invoices.pay, Invoices.followUp],
});
