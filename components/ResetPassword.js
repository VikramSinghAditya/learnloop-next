"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";

export default function ResetPassword() {
  const router = useRouter();
  const [ready, setReady] = useState(null); // null = still checking the link
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [busy, setBusy] = useState(false);

  // The link in the email signs the person in briefly; we just check that happened
  useEffect(() => {
    if (!supabase) {
      setReady(false);
      return;
    }
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setReady(true);
    });
    supabase.auth.getSession().then(({ data: s }) => {
      setReady((current) => (current === true ? true : Boolean(s.session)));
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function submit(e) {
    e.preventDefault();
    setMsg({ type: "", text: "" });

    if (password.length < 8) {
      setMsg({ type: "error", text: "Use at least 8 characters." });
      return;
    }
    if (password !== confirm) {
      setMsg({ type: "error", text: "The two passwords do not match." });
      return;
    }

    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);

    if (error) {
      setMsg({ type: "error", text: error.message });
    } else {
      setMsg({ type: "ok", text: "Password updated. Taking you to your courses…" });
      setTimeout(() => router.push("/dashboard"), 1200);
    }
  }

  return (
    <main className="dash">
      <div className="container narrow">
        <h1>Set a new password</h1>

        {ready === null && <p className="empty">Checking your link…</p>}

        {ready === false && (
          <>
            <p className="notice error">This reset link is invalid or has expired. Request a new one from the log in page.</p>
            <Link href="/login" className="btn btn-primary">Back to log in</Link>
          </>
        )}

        {ready === true && (
          <form onSubmit={submit} noValidate>
            <p className="auth-sub">Choose a password with at least 8 characters.</p>

            <div className="field">
              <label htmlFor="newPassword">New password</label>
              <input
                id="newPassword"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="confirmPassword">Confirm new password</label>
              <input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary btn-lg auth-submit" disabled={busy}>
              {busy ? "Please wait…" : "Update password"}
            </button>
            <p className={"form-msg-auth " + msg.type} role="status">{msg.text}</p>
          </form>
        )}
      </div>
    </main>
  );
}
