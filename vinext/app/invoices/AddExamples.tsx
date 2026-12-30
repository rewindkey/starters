"use client";
import { useState } from "react";
import "../browser";
import { addExamples } from "./examples";

export function AddExamples() {
  const { run, pending } = addExamples.use();
  const [message, setMessage] = useState("");
  return (
    <div className="card empty">
      <p>No invoices yet. Write your first one, or look around with three examples.</p>
      <button
        className="quiet"
        disabled={pending}
        onClick={() => run().otherwise((reason) => setMessage(reason.message))}
      >
        Add three examples
      </button>
      {message && <p role="alert">{message}</p>}
    </div>
  );
}
