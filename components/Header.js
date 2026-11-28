"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";
import ThemeToggle from "./ThemeToggle";

export default function Header() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  // Keep the header in sync with the logged-in user
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // Ask the database whether this user is an admin (only used to show the Admin link)
  useEffect(() => {
    if (!supabase || !user) {
      setIsAdmin(false);
      return;
    }
    supabase.rpc("is_admin").then(({ data }) => setIsAdmin(data === true));
  }, [user]);

  async function logOut() {
    await supabase.auth.signOut();
    setOpen(false);
    router.push("/");
  }

  const close = () => setOpen(false);

  return (
    <header className="site-header">
      <div className="container nav">
        <Link href="/" className="logo" aria-label="Learnloop home">
          <span className="logo-mark" aria-hidden="true">L</span>
          Learnloop
        </Link>

        <nav className={"nav-menu" + (open ? " open" : "")} id="navMenu">
          <Link href="/#courses" onClick={close}>Courses</Link>
          <Link href="/#how" onClick={close}>How it works</Link>
          <Link href="/#reviews" onClick={close}>Reviews</Link>
          <Link href="/#join" onClick={close}>Newsletter</Link>

          {user ? (
            <>
              <Link href="/dashboard" className="btn btn-ghost nav-login" onClick={close}>My courses</Link>
              {isAdmin && (
                <Link href="/admin" className="btn btn-ghost" onClick={close}>Admin</Link>
              )}
              <button type="button" className="btn btn-primary" onClick={logOut}>Log out</button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost nav-login" onClick={close}>Log in</Link>
              <Link href="/login?mode=signup" className="btn btn-primary" onClick={close}>Start free</Link>
            </>
          )}
        </nav>

        <div className="nav-actions">
          <ThemeToggle />
          <button
            className="nav-toggle"
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="navMenu"
            onClick={() => setOpen(!open)}
          >
            <span></span><span></span><span></span>
          </button>
        </div>
      </div>
    </header>
  );
}
