"use client";
import { auth } from "@rewindkey/sdk/client";
import { useState } from "react";
import "../browser";
import { myRights } from "./rights";

export function Invite() {
  const { data: rights } = myRights.use();
  const [link, setLink] = useState("");
  const [message, setMessage] = useState("");

  async function invite() {
    setMessage("");
    const made = await auth.invites.create({ role: "member", uses: 1 })
      .otherwise((reason) => setMessage(reason.message));
    if (made?.token) setLink(`${location.origin}/join#t=${made.token}`);
  }

  if (rights === undefined) return null;
  if (!rights.invite) return <p>You are a member of this company.</p>;
  return (
    <div className="card stack">
      <p>A link lets one person join. It works for seven days.</p>
      {link && (
        <label>
          Send this link
          <input value={link} readOnly onFocus={(event) => event.target.select()} />
        </label>
      )}
      {message && <p role="alert">{message}</p>}
      <button onClick={invite}>{link ? "Make another link" : "Make a link"}</button>
    </div>
  );
}
