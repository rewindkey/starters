import { permissions, Platform, roles } from "@rewindkey/sdk";

export const Invoices = permissions("invoices", {
  read: {},
  write: {},
  void: {},
});

// Whoever signs up owns their company and may do everything in it.
export const Roles = roles({
  // Somebody who helps to run it.
  admin: [Invoices, Platform.invites.create],
  // Somebody the owner invited.
  member: [Invoices.read, Invoices.write],
});
