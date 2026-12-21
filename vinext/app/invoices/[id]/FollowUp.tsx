import type { Id } from "@rewindkey/sdk";
import { notes, type invoices } from "../tables";
import { recentNotes } from "./notes";
import { NoteForm } from "./NoteForm";

export async function FollowUp({ id }: { id: Id<typeof invoices> }) {
  const result = await recentNotes({ id });
  if (!result.ok) return <p role="alert">{result.problem.message}</p>;
  return (
    <section>
      <h2>Follow-up</h2>
      <NoteForm invoiceId={id} noteId={notes.newId()} />
      {result.value.map((note) => (
        <p key={note.id} className="card note">
          <small>{note.mine ? "You" : "Teammate"} · {new Date(note.at).toISOString().slice(0, 10)}</small>
          <br />{note.body}
        </p>
      ))}
    </section>
  );
}
