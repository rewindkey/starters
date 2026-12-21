"use client";
import { Auth, auth } from "@rewindkey/sdk/client";
import { useState } from "react";
import "../browser";

// Sign-in and sign-up are served by the platform; this form only calls them. The session is a
// cookie, so the next page load is signed in.
// A problem's message is written for people; a platform condition's is not, so it gets a sentence.
const say = (reason: { problem: boolean; message: string }) =>
  reason.problem ? `${reason.message}.` : "Something went wrong on our side. Try again in a moment.";

export function AuthForm() {
  const [mode, setMode] = useState<"signIn" | "signUp">("signIn");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="card" style={{ maxWidth: "28rem", margin: "2rem auto" }}>
      <h1>{mode === "signIn" ? "Sign in" : "Create your account"}</h1>
      <form
        className="stack"
        onSubmit={async (event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const email = String(form.get("email"));
          const password = String(form.get("password"));
          setBusy(true);
          setError("");
          const done =
            mode === "signIn"
              ? await auth.signIn({ email, password })
                  .on(Auth.wrongCredentials, () => setError("Wrong email or password."))
                  .otherwise((reason) => setError(say(reason)))
              : await auth.signUp({ email, password, name: String(form.get("name")) })
                  .on(Auth.emailTaken, () => setError("This address already has an account. Sign in instead."))
                  .on(Auth.weakPassword, ({ reason }) => setError(`Choose a stronger password: ${reason}`))
                  .otherwise((reason) => setError(say(reason)));
          setBusy(false);
          if (done !== undefined) location.assign("/");
        }}
      >
        {mode === "signUp" && (
          <label>Your name<input name="name" autoComplete="name" required maxLength={80} /></label>
        )}
        <label>Email<input name="email" type="email" autoComplete="email" required /></label>
        <label>
          Password
          <input name="password" type="password" autoComplete={mode === "signIn" ? "current-password" : "new-password"} required minLength={8} />
        </label>
        {error !== "" && <p className="error">{error}</p>}
        <button type="submit" disabled={busy}>{mode === "signIn" ? "Sign in" : "Sign up"}</button>
        <button type="button" className="secondary" onClick={() => { setMode(mode === "signIn" ? "signUp" : "signIn"); setError(""); }}>
          {mode === "signIn" ? "New here? Create an account" : "Have an account? Sign in"}
        </button>
      </form>
    </div>
  );
}
