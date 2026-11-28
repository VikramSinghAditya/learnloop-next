"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [items, setItems] = useState(null); // null = still loading
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from("enrollments")
      .select("id, progress, courses(id, title, category, level, lessons, hours, icon, color)")
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
      setItems([]);
    } else {
      setItems(data);
    }
  }, []);

  useEffect(() => {
    if (!supabase) {
      setItems([]);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) {
        router.replace("/login");
        return;
      }
      setUser(data.session.user);
      load();
    });
  }, [router, load]);

  async function addProgress(item) {
    const next = Math.min(100, item.progress + 10);
    const { error } = await supabase.from("enrollments").update({ progress: next }).eq("id", item.id);
    if (error) {
      setError(error.message);
      return;
    }
    setItems((list) => list.map((i) => (i.id === item.id ? { ...i, progress: next } : i)));
  }

  async function leave(item) {
    const { error } = await supabase.from("enrollments").delete().eq("id", item.id);
    if (error) {
      setError(error.message);
      return;
    }
    setItems((list) => list.filter((i) => i.id !== item.id));
  }

  if (!supabase) {
    return (
      <main className="dash">
        <div className="container">
          <p className="notice error">The database is not connected yet. See the setup steps.</p>
        </div>
      </main>
    );
  }

  const first = (user?.user_metadata?.full_name || user?.email || "").split(" ")[0];
  const total = items ? items.length : 0;
  const done = items ? items.filter((i) => i.progress >= 100).length : 0;
  const average = total > 0 ? Math.round(items.reduce((sum, i) => sum + i.progress, 0) / total) : 0;

  return (
    <main className="dash">
      <div className="container">
        <div className="dash-head">
          <div>
            <h1>{first ? "Hello, " + first : "Your dashboard"}</h1>
            <p>Here is where your learning stands today.</p>
          </div>
          <Link href="/#courses" className="btn btn-outline">Browse more courses</Link>
        </div>

        {error && <p className="notice error" role="alert">{error}</p>}

        <div className="dash-stats">
          <div className="dash-stat"><strong>{total}</strong><span>courses enrolled</span></div>
          <div className="dash-stat"><strong>{average}%</strong><span>average progress</span></div>
          <div className="dash-stat"><strong>{done}</strong><span>courses completed</span></div>
        </div>

        {items === null && <p className="empty">Loading your courses…</p>}

        {items !== null && items.length === 0 && (
          <div className="empty-state">
            <h3>No courses yet</h3>
            <p>Pick a course from the catalogue and it will show up here.</p>
            <Link href="/#courses" className="btn btn-primary">Find a course</Link>
          </div>
        )}

        {items !== null && items.length > 0 && (
          <div className="course-grid">
            {items.map((item) => {
              const c = item.courses;
              return (
                <article className="course" key={item.id}>
                  <div className="course-art" style={{ background: c.color }} aria-hidden="true">{c.icon}</div>
                  <div className="course-body">
                    <div className="course-meta">{c.category} · {c.level}</div>
                    <h3><Link href={"/courses/" + c.id}>{c.title}</Link></h3>
                    <div className="progress" role="progressbar" aria-valuenow={item.progress} aria-valuemin={0} aria-valuemax={100}>
                      <span style={{ width: item.progress + "%" }}></span>
                    </div>
                    <span className="progress-label">{item.progress}% complete</span>
                    <div className="dash-actions">
                      <button type="button" className="btn btn-primary btn-sm" disabled={item.progress >= 100} onClick={() => addProgress(item)}>
                        {item.progress >= 100 ? "Completed" : "Finish a lesson"}
                      </button>
                      <Link href={"/courses/" + c.id} className="btn btn-ghost btn-sm">Open</Link>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => leave(item)}>Leave</button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
