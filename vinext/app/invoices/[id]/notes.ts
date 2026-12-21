import { Http, mutation, query, signedIn } from "@rewindkey/sdk";
import { Invoices } from "../access";
import { Invoicing } from "../problems";
import { invoices, notes } from "../tables";
import { writeLimit } from "../writeLimit";
import { withInvoice } from "./withInvoice";

export const recentNotes = query()
  .route(Http.get("/v1/invoices/:id/notes"))
  .can(signedIn)
  .use(withInvoice)
  .input({ id: invoices.id })
  .problems(Invoicing.notFound)
  .handle(async (_, { invoice, me }) => {
    const rows = await notes.byInvoice(invoice.id).descending().first(20);
    return rows.map(({ id, author, body, createdAt }) => ({
      id, body, mine: author === me.id, at: Number(createdAt.toEpochMillis()),
    }));
  });

export const addNote = mutation()
  .can(Invoices.followUp).limit(writeLimit).use(withInvoice)
  .input({ id: invoices.id, noteId: notes.id, body: notes.body })
  .problems(Invoicing.notFound, Invoicing.emptyNote, Invoicing.noteConflict)
  .handle(async ({ noteId, body }, { invoice, me }) => {
    const text = body.trim();
    if (!text) Invoicing.emptyNote.raise();
    const previous = await notes.get(noteId);
    if (previous) {
      if (previous.invoice !== invoice.id || previous.author !== me.id || previous.body !== text) {
        Invoicing.noteConflict.raise();
      }
      return { id: previous.id };
    }
    await notes.insert({ id: noteId, invoice: invoice.id, author: me.id, body: text });
    return { id: noteId };
  });
