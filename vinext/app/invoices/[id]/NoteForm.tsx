"use client";
import type { Id } from "@rewindkey/sdk";
import { useActionState } from "react";
import type { invoices, notes } from "../tables";
import { addNote } from "./notes";
import "../../browser";

type Props = { invoiceId: Id<typeof invoices>; noteId: Id<typeof notes> };

export function NoteForm({ invoiceId, noteId }: Props) {
  const [last, submit, pending] = useActionState(addNote, undefined);
  const form = addNote.useForm();
  const problem = last?.problem ?? form.problem;
  return (
    <form className="row" action={submit}>
      <input type="hidden" name="id" value={invoiceId} />
      <input type="hidden" name="noteId" value={noteId} />
      <label>Team note
        <input name="body" maxLength={500} required placeholder="Call again Friday"
          defaultValue={last?.fields?.["body"] ?? form.fields["body"]} />
      </label>
      <button disabled={pending}>Add note</button>
      {problem && <p className="error">{problem.message}</p>}
    </form>
  );
}
