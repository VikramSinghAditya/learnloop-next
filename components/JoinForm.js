"use client";

import { useState } from "react";
import { supabase } from "../lib/supabase";

const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export default function JoinForm() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const value = email.trim();

    if (!emailOk(value)) {
      setMsg({ type: "error", text: "Enter a valid email address, like name@example.com." });
      return;
    }
    if (!supabase) {
      setMsg({ type: "error", text: "The database is not connected yet. See the setup steps." });
      return;
    }

    setBusy(true);
    const { error } = await supabase.from("subscribers").insert({ email: value });
    setBusy(false);

    // 23505 = this email is already in the table
    if (!error || error.code === "23505") {
      setMsg({ type: "ok", text: "You’re on the list. Watch " + value + " for your study plan." });
      setEmail("");
    } else {
      setMsg({ type: "error", text: "Something went wrong: " + error.message });
    }
  }

  return (
    <form className="join-form" onSubmit={submit} noValidate>
      <label htmlFor="email" className="sr-only">Email address</label>
      <input
        type="email"
        id="email"
        placeholder="you@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <button type="submit" className="btn btn-accent" disabled={busy}>
        {busy ? "Please wait…" : "Join the newsletter"}
      </button>
      <p className={"form-msg " + msg.type} role="status">{msg.text}</p>
    </form>
  );
}
