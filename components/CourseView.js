"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";
import { toVideo } from "../lib/video";

export default function CourseView({ id }) {
  const router = useRouter();
  const [status, setStatus] = useState("loading"); // loading | ready | missing | nodb
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [current, setCurrent] = useState(0);
  const [enrolled, setEnrolled] = useState(false);
  const [note, setNote] = useState({ type: "", text: "" });

  const loadLessons = useCallback(async () => {
    const { data } = await supabase
      .from("lessons")
      .select("*")
      .eq("course_id", id)
      .order("sort_order");
    setLessons(data || []);
  }, [id]);

  useEffect(() => {
    if (!supabase) {
      setStatus("nodb");
      return;
    }
    let cancelled = false;

    async function load() {
      const { data: c } = await supabase.from("courses").select("*").eq("id", id).maybeSingle();
      if (cancelled) return;
      if (!c) {
        setStatus("missing");
        return;
      }
      setCourse(c);
      await loadLessons();

      const { data: s } = await supabase.auth.getSession();
      if (s.session) {
        const { data: e } = await supabase.from("enrollments").select("id").eq("course_id", id).maybeSingle();
        if (!cancelled) setEnrolled(Boolean(e));
      }
      if (!cancelled) setStatus("ready");
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [id, loadLessons]);

  async function enroll() {
    setNote({ type: "", text: "" });
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      router.push("/login?mode=signup");
      return;
    }

    const { error } = await supabase
      .from("enrollments")
      .insert({ course_id: course.id, user_id: data.session.user.id });

    if (!error || error.code === "23505") {
      setEnrolled(true);
      setNote({ type: "ok", text: "You’re enrolled. All lessons are unlocked." });
      await loadLessons(); // the database now lets this student see every lesson
    } else {
      setNote({ type: "error", text: "Could not enroll: " + error.message });
    }
  }

  if (status === "nodb") {
    return (
      <main className="course-page">
        <div className="container"><p className="notice error">The database is not connected yet. See the setup steps.</p></div>
      </main>
    );
  }
  if (status === "loading") {
    return (
      <main className="course-page">
        <div className="container"><p className="empty">Loading course…</p></div>
      </main>
    );
  }
  if (status === "missing") {
    return (
      <main className="course-page">
        <div className="container">
          <h1>Course not found</h1>
          <p>That course does not exist or was removed.</p>
          <Link href="/#courses" className="btn btn-primary">Browse courses</Link>
        </div>
      </main>
    );
  }

  const lesson = lessons[current];
  const video = lesson ? toVideo(lesson.video_url) : null;

  return (
    <main className="course-page">
      <div className="container">
        <p className="course-meta">{course.category} · {course.level} · {course.hours} hours</p>
        <h1>{course.icon} {course.title}</h1>

        {note.text && <p className={"notice " + note.type} role="status">{note.text}</p>}

        {!enrolled && (
          <p className="notice">
            Lesson 1 is a free preview. Enroll to unlock the rest. {" "}
            <button type="button" className="link-btn" onClick={enroll}>Enroll free</button>
          </p>
        )}

        <div className="course-layout">
          <div>
            <div className="player">
              {video && video.type === "youtube" && (
                <iframe
                  key={video.src}
                  src={video.src}
                  title={lesson.title}
                  allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              )}
              {video && video.type === "file" && <video key={video.src} src={video.src} controls />}
              {!video && (
                <p>{lessons.length === 0 ? "No lessons have been added to this course yet." : "This video cannot be played."}</p>
              )}
            </div>
            {lesson && <p className="now-playing">{lesson.sort_order}. {lesson.title}</p>}
          </div>

          <aside className="panel">
            <h2>Lessons</h2>
            {lessons.length === 0 ? (
              <p className="course-info">Check back soon.</p>
            ) : (
              <ol className="lesson-list">
                {lessons.map((l, i) => (
                  <li key={l.id}>
                    <button
                      type="button"
                      className={"lesson-btn" + (i === current ? " is-active" : "")}
                      onClick={() => setCurrent(i)}
                    >
                      <span className="lesson-num">{l.sort_order}</span>
                      <span>{l.title}</span>
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}
