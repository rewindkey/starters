import { Limit } from "@rewindkey/sdk";

// Shared by customer creation, invoicing and payments.
export const writeLimit = Limit.perUser(60).perMinute();
