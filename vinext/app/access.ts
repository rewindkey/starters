import { permissions, roles } from "@rewindkey/sdk";

export const Invoices = permissions("invoices", {
  read: {},
  write: {},
  void: {},
});

// Whoever signs up owns their company and may do everything in it.
export const Roles = roles({
  // Somebody the owner invited.
  member: [Invoices.read, Invoices.write],
});
