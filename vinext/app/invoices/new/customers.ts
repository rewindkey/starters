import { Http, mutation, query, signedIn } from "@rewindkey/sdk";
import { Invoices } from "../access";
import { writeLimit } from "../writeLimit";
import { customers } from "../tables";

// The caller picks the id, so sending the same request twice adds one customer.
export const addCustomer = mutation()
  .route(Http.post("/v1/customers"))
  .can(Invoices.create)
  .limit(writeLimit)
  .input({ id: customers.id, name: customers.title, email: customers.email })
  .handle(async (input) => {
    const existing = await customers.get(input.id);
    if (existing !== null) return { id: existing.id, name: existing.title, email: existing.email };
    const added = await customers.insert({ id: input.id, title: input.name, email: input.email });
    return { id: added.id, name: added.title, email: added.email };
  });

export const customerList = query()
  .route(Http.get("/v1/customers"))
  .can(signedIn)
  .handle(async () => {
    const rows = await customers.byTitle().first(200);
    return rows.map((c) => ({ id: c.id, name: c.title, email: c.email }));
  });
