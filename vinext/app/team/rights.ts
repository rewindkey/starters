import { Platform, query } from "@rewindkey/sdk";
import { Invoices } from "../access";

export const myRights = query()
  .can(Invoices.read)
  .handle(async (_input, { can }) => ({
    invite: can(Platform.invites.create),
  }));
