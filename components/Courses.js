"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";
import { fallbackCourses } from "../data/courses";

const FILTERS = ["All", "Programming", "Data", "Design", "Business", "Languages"];

export default function Courses() {
  const router = useRouter();
  const [courses, setCourses] = useState(fallbackCourses);
  const [filter, setFilter] = useState("All");
  const [term, setTerm] = useState("");
  const [note, setNote] = useState({ type: "", text: "" });

  // Load the course list from the database (falls back to local data if it fails)
  useEffect(() => {
    if (!supabase) return;
    supabase
      .from("courses")
      .select("*")
      .order("id")
      .then(({ data, error }) => {
        if (!error && data && data.length > 0) setCourses(data);
      });
  }, []);

  const list = useMemo(() => {
    const t = term.trim().toLowerCase();
    return courses.filter(
      (c) => (filter === "All" || c.category === filter) && c.title.toLowerCase().includes(t)
    );
  }, [courses, filter, term]);

  async function enroll(course) {
    setNote({ type: "", text: "" });

    if (!supabase || !course.id) {
      setNote({ type: "error", text: "The database is not connected yet, so enrolling is switched off. See the setup steps." });
      return;
    }

    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      router.push("/login?mode=signup");
      return;
    }

    const { error } = await supabase
      .from("enrollments")
      .insert({ course_id: course.id, user_id: data.session.user.id });

    if (!error) {
      setNote({ type: "ok", text: "You’re enrolled in " + course.title + ". Find it on your dashboard under My courses." });
    } else if (error.code === "23505") {
      setNote({ type: "ok", text: "You’re already enrolled in " + course.title + "." });
    } else {
      setNote({ type: "error", text: "Could not enroll: " + error.message });
    }
  }

  return (
    <section className="section" id="courses">
      <div className="container">
        <div className="section-head">
          <h2>Find your next course</h2>
          <p>Filter by topic or search by name. Every course starts with a free first lesson.</p>
        </div>

        <div className="course-tools">
          <div className="filters" role="group" aria-label="Filter courses by topic">
            {FILTERS.map((name) => (
              <button
                key={name}
                type="button"
                className={"chip" + (filter === name ? " is-active" : "")}
                onClick={() => setFilter(name)}
              >
                {name}
              </button>
            ))}
          </div>
          <label className="search">
            <span className="sr-only">Search courses</span>
            <input type="search" placeholder="Search courses" value={term} onChange={(e) => setTerm(e.target.value)} />
          </label>
        </div>

        {note.text && (
          <p className={"notice " + note.type} role="status">{note.text}</p>
        )}

        <div className="course-grid">
          {list.map((c) => (
            <article className="course" key={c.id ?? c.title}>
              <div className="course-art" style={{ background: c.color }} aria-hidden="true">{c.icon}</div>
              <div className="course-body">
                <div className="course-meta">{c.category} · {c.level}</div>
                <h3>{c.id ? <Link href={"/courses/" + c.id}>{c.title}</Link> : c.title}</h3>
                <p className="course-info">{c.lessons} lessons · {c.hours} hours</p>
                <div className="course-foot">
                  <span className="rating">★ {c.rating}</span>
                  <button type="button" className="course-link" onClick={() => enroll(c)}>Enroll free</button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {list.length === 0 && (
          <p className="empty">No courses match that search. Try a different word or clear the filter.</p>
        )}
      </div>
    </section>
  );
}
