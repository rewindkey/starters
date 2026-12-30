"use client";
import { Auth, auth } from "@rewindkey/sdk/client";
import { type FormEvent, useState } from "react";
import "../browser";

const toInvoices = () => location.assign("/");

/** Signs up or signs in, then goes to the invoices or does what [done] says. */
export function SignIn({ done = toInvoices }: { done?: () => void }) {
  const [isNew, setIsNew] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name"));
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    setMessage("");
    setBusy(true);
    const session = isNew
      ? await auth.signUp({ email, password, name })
        .on(Auth.emailTaken, () => setMessage("This address has an account."))
        .on(Auth.weakPassword, () => setMessage("Choose a stronger password."))
        .otherwise((reason) => setMessage(reason.message))
      : await auth.signIn({ email, password })
        .on(Auth.wrongCredentials, () =>
          setMessage("Wrong email or password."))
        .otherwise((reason) => setMessage(reason.message));
    if (session === undefined) setBusy(false);
    else done();
  }

  return (
    <form className="card stack narrow" onSubmit={submit}>
      <h1>{isNew ? "Create an account" : "Sign in"}</h1>
      {isNew && (
        <label>Your name<input name="name" autoComplete="name" required /></label>
      )}
      <label>
        Email<input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        Password
        <input
          name="password" type="password" minLength={8} required
          autoComplete={isNew ? "new-password" : "current-password"}
        />
      </label>
      {message && <p role="alert">{message}</p>}
      <button disabled={busy}>{isNew ? "Sign up" : "Sign in"}</button>
      <button type="button" className="quiet" onClick={() => setIsNew(!isNew)}>
        {isNew ? "I have an account" : "I am new here"}
      </button>
    </form>
  );
}
