"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";

const copy = {
  login: {
    title: "Welcome back",
    sub: "Log in to continue your streak.",
    button: "Log in",
    switchText: "New to Learnloop?",
    switchBtn: "Create an account",
    placeholder: "Enter your password",
    autoComplete: "current-password",
  },
  signup: {
    title: "Create your account",
    sub: "Free to start. No card needed.",
    button: "Create account",
    switchText: "Already have an account?",
    switchBtn: "Log in",
    placeholder: "At least 8 characters",
    autoComplete: "new-password",
  },
};

const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

function strengthOf(v) {
  if (!v) return { width: "0%", text: "Use 8 or more characters", color: "var(--coral)" };
  let score = 0;
  if (v.length >= 8) score++;
  if (/[a-z]/.test(v) && /[A-Z]/.test(v)) score++;
  if (/\d/.test(v)) score++;
  if (/[^A-Za-z0-9]/.test(v)) score++;
  const levels = [
    { width: "25%", text: "Weak", color: "var(--coral)" },
    { width: "25%", text: "Weak", color: "var(--coral)" },
    { width: "50%", text: "Fair", color: "var(--accent)" },
    { width: "75%", text: "Good", color: "var(--mint)" },
    { width: "100%", text: "Strong", color: "var(--mint)" },
  ];
  return levels[score];
}

export default function AuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "", terms: false });
  const [errors, setErrors] = useState({});
  const [showPass, setShowPass] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [busy, setBusy] = useState(false);

  // /login?mode=signup opens on the sign-up tab
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("mode") === "signup") setMode("signup");
  }, []);

  const c = copy[mode];
  const strength = strengthOf(form.password);

  function switchMode(next) {
    setMode(next);
    setErrors({});
    setMsg({ type: "", text: "" });
  }

  const update = (field) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [field]: value }));
  };

  function validate() {
    const found = {};
    if (mode === "signup" && form.name.trim().length < 2) found.name = "Enter your full name.";
    if (!emailOk(form.email.trim())) found.email = "Enter a valid email, like name@example.com.";
    if (mode === "login" && !form.password) found.password = "Enter your password.";
    if (mode === "signup" && form.password.length < 8) found.password = "Use at least 8 characters.";
    if (mode === "signup" && !form.terms) found.terms = "Agree to the terms to create your account.";
    return found;
  }

  async function forgotPassword() {
    setMsg({ type: "", text: "" });
    const email = form.email.trim();

    if (!emailOk(email)) {
      setErrors({ email: "Enter your email first, then choose Forgot password." });
      return;
    }
    if (!supabase) {
      setMsg({ type: "error", text: "The database is not connected yet. See the setup steps." });
      return;
    }

    setErrors({});
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + "/reset-password",
    });

    if (error) {
      setMsg({ type: "error", text: error.message });
    } else {
      setMsg({ type: "ok", text: "If an account exists for " + email + ", a reset link is on its way." });
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMsg({ type: "", text: "" });

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    if (!supabase) {
      setMsg({ type: "error", text: "The database is not connected yet. See the setup steps." });
      return;
    }

    setBusy(true);
    try {
      const email = form.email.trim();

      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password: form.password });
        if (error) throw error;
        router.push("/dashboard");
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password: form.password,
          options: { data: { full_name: form.name.trim() } },
        });
        if (error) throw error;

        if (data.session) {
          router.push("/dashboard");
        } else {
          // Email confirmation is switched on in Supabase: the user must click the link first
          setMsg({ type: "ok", text: "Almost done. Check " + email + " for a confirmation link, then log in." });
        }
      }
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth">
      <section className="auth-side">
        <div className="auth-side-inner">
          <h2>Pick up where you left off.</h2>
          <p>Your progress, quiz streak and certificates are saved to your account on every device.</p>
          <ul className="auth-points">
            <li>Resume any lesson exactly where you stopped</li>
            <li>Get a weekly study plan that fits your schedule</li>
            <li>Download certificates when you finish a course</li>
          </ul>
        </div>
      </section>

      <section className="auth-card">
        <div className="auth-tabs" role="tablist" aria-label="Choose log in or sign up">
          <button type="button" role="tab" className="auth-tab" aria-selected={mode === "login"} onClick={() => switchMode("login")}>
            Log in
          </button>
          <button type="button" role="tab" className="auth-tab" aria-selected={mode === "signup"} onClick={() => switchMode("signup")}>
            Sign up
          </button>
        </div>

        <h1>{c.title}</h1>
        <p className="auth-sub">{c.sub}</p>

        <form onSubmit={handleSubmit} noValidate>
          {mode === "signup" && (
            <div className="field">
              <label htmlFor="name">Full name</label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                placeholder="Your name"
                value={form.name}
                onChange={update("name")}
                className={errors.name ? "invalid" : ""}
                aria-invalid={Boolean(errors.name)}
              />
              <p className="field-error">{errors.name}</p>
            </div>
          )}

          <div className="field">
            <label htmlFor="authEmail">Email</label>
            <input
              id="authEmail"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={update("email")}
              className={errors.email ? "invalid" : ""}
              aria-invalid={Boolean(errors.email)}
            />
            <p className="field-error">{errors.email}</p>
          </div>

          <div className="field">
            <div className="label-row">
              <label htmlFor="password">Password</label>
              {mode === "login" && (
                <button type="button" className="link-btn" onClick={forgotPassword}>Forgot password?</button>
              )}
            </div>
            <div className="password-wrap">
              <input
                id="password"
                type={showPass ? "text" : "password"}
                autoComplete={c.autoComplete}
                placeholder={c.placeholder}
                value={form.password}
                onChange={update("password")}
                className={errors.password ? "invalid" : ""}
                aria-invalid={Boolean(errors.password)}
              />
              <button
                type="button"
                className="show-btn"
                onClick={() => setShowPass(!showPass)}
                aria-label={showPass ? "Hide password" : "Show password"}
              >
                {showPass ? "Hide" : "Show"}
              </button>
            </div>
            {mode === "signup" && (
              <div className="strength">
                <div className="strength-bar">
                  <span style={{ width: strength.width, background: strength.color }}></span>
                </div>
                <span className="strength-label">{strength.text}</span>
              </div>
            )}
            <p className="field-error">{errors.password}</p>
          </div>

          {mode === "signup" && (
            <>
              <label className="check">
                <input type="checkbox" checked={form.terms} onChange={update("terms")} />
                <span>I agree to the Terms of use and Privacy policy</span>
              </label>
              <p className="field-error">{errors.terms}</p>
            </>
          )}

          <button type="submit" className="btn btn-primary btn-lg auth-submit" disabled={busy}>
            {busy ? "Please wait…" : c.button}
          </button>
          <p className={"form-msg-auth " + msg.type} role="status">{msg.text}</p>
        </form>

        <p className="auth-switch">
          <span>{c.switchText}</span>{" "}
          <button type="button" className="link-btn" onClick={() => switchMode(mode === "login" ? "signup" : "login")}>
            {c.switchBtn}
          </button>
        </p>
      </section>
    </main>
  );
}
