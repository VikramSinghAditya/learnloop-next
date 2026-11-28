"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";
import { toVideo } from "../lib/video";

const CATEGORIES = ["Programming", "Data", "Design", "Business", "Languages"];
const LEVELS = ["Beginner", "Intermediate", "Advanced"];
const COLORS = [
  { name: "Blue", value: "#e3f0ff" },
  { name: "Mint", value: "#e6f7f2" },
  { name: "Yellow", value: "#fff4d6" },
  { name: "Lavender", value: "#ece9ff" },
  { name: "Pink", value: "#ffe9ec" },
];

const emptyCourse = { title: "", category: "Programming", level: "Beginner", hours: "1", icon: "📘", color: "#e3f0ff" };

export default function AdminPanel() {
  const router = useRouter();
  const [access, setAccess] = useState("checking"); // checking | ok | denied | nodb
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState(emptyCourse);
  const [selected, setSelected] = useState("");
  const [lessons, setLessons] = useState([]);
  const [lessonForm, setLessonForm] = useState({ title: "", url: "" });
  const [note, setNote] = useState({ type: "", text: "" });

  const say = (type, text) => setNote({ type, text });

  const loadCourses = useCallback(async () => {
    const { data, error } = await supabase.from("courses").select("*").order("id");
    if (error) setNote({ type: "error", text: error.message });
    else setCourses(data);
  }, []);

  const loadLessons = useCallback(async (courseId) => {
    if (!courseId) {
      setLessons([]);
      return;
    }
    const { data, error } = await supabase
      .from("lessons")
      .select("*")
      .eq("course_id", courseId)
      .order("sort_order");
    if (error) setNote({ type: "error", text: error.message });
    else setLessons(data);
  }, []);

  // Only admins get in. (The database enforces this too, not just this page.)
  useEffect(() => {
    if (!supabase) {
      setAccess("nodb");
      return;
    }
    supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session) {
        router.replace("/login");
        return;
      }
      const { data: isAdmin } = await supabase.rpc("is_admin");
      if (isAdmin === true) {
        setAccess("ok");
        loadCourses();
      } else {
        setAccess("denied");
      }
    });
  }, [router, loadCourses]);

  useEffect(() => {
    if (access === "ok") loadLessons(selected);
  }, [access, selected, loadLessons]);

  const setField = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  async function addCourse(e) {
    e.preventDefault();
    setNote({ type: "", text: "" });

    const hours = Number(form.hours);
    if (form.title.trim().length < 3) return say("error", "Give the course a title (at least 3 characters).");
    if (!Number.isFinite(hours) || hours < 1) return say("error", "Hours must be 1 or more.");

    const { error } = await supabase.from("courses").insert({
      title: form.title.trim(),
      category: form.category,
      level: form.level,
      hours: Math.round(hours),
      icon: form.icon.trim() || "📘",
      color: form.color,
    });

    if (error) return say("error", "Could not add the course: " + error.message);
    say("ok", "Course added. It is now on the home page.");
    setForm(emptyCourse);
    loadCourses();
  }

  async function deleteCourse(course) {
    const sure = window.confirm(
      "Delete “" + course.title + "”? Its lessons and all student enrollments in it will be deleted too."
    );
    if (!sure) return;

    const { error } = await supabase.from("courses").delete().eq("id", course.id);
    if (error) return say("error", "Could not delete: " + error.message);

    say("ok", "Course deleted.");
    if (String(course.id) === selected) setSelected("");
    loadCourses();
  }

  async function addLesson(e) {
    e.preventDefault();
    setNote({ type: "", text: "" });

    if (!selected) return say("error", "Choose a course first.");
    if (lessonForm.title.trim().length < 2) return say("error", "Give the lesson a title.");
    if (!toVideo(lessonForm.url)) {
      return say("error", "Use a YouTube link, or a direct https link to an .mp4 or .webm file.");
    }

    const nextOrder = lessons.reduce((max, l) => Math.max(max, l.sort_order), 0) + 1;
    const { error } = await supabase.from("lessons").insert({
      course_id: Number(selected),
      title: lessonForm.title.trim(),
      video_url: lessonForm.url.trim(),
      sort_order: nextOrder,
    });

    if (error) return say("error", "Could not add the lesson: " + error.message);
    say("ok", "Lesson " + nextOrder + " added.");
    setLessonForm({ title: "", url: "" });
    loadLessons(selected);
    loadCourses(); // the lesson count on the course card updates automatically
  }

  async function deleteLesson(lesson) {
    if (!window.confirm("Delete lesson “" + lesson.title + "”?")) return;
    const { error } = await supabase.from("lessons").delete().eq("id", lesson.id);
    if (error) return say("error", "Could not delete: " + error.message);
    say("ok", "Lesson deleted.");
    loadLessons(selected);
    loadCourses();
  }

  if (access === "nodb") {
    return (
      <main className="dash"><div className="container">
        <p className="notice error">The database is not connected yet. See the setup steps.</p>
      </div></main>
    );
  }
  if (access === "checking") {
    return <main className="dash"><div className="container"><p className="empty">Checking access…</p></div></main>;
  }
  if (access === "denied") {
    return (
      <main className="dash"><div className="container narrow">
        <h1>Admins only</h1>
        <p className="notice error">This account is not an admin, so it cannot manage courses.</p>
      </div></main>
    );
  }

  return (
    <main className="dash">
      <div className="container">
        <div className="dash-head">
          <div>
            <h1>Admin</h1>
            <p>Add courses and lesson videos. Changes show on the site straight away.</p>
          </div>
        </div>

        {note.text && <p className={"notice " + note.type} role="status">{note.text}</p>}

        {/* ---------- Add a course ---------- */}
        <section className="panel">
          <h2>Add a course</h2>
          <form onSubmit={addCourse} noValidate>
            <div className="form-grid">
              <div className="field wide">
                <label htmlFor="c-title">Title</label>
                <input id="c-title" type="text" value={form.title} onChange={setField("title")} placeholder="e.g. Intro to Machine Learning" />
              </div>
              <div className="field">
                <label htmlFor="c-cat">Category</label>
                <select id="c-cat" value={form.category} onChange={setField("category")}>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="c-level">Level</label>
                <select id="c-level" value={form.level} onChange={setField("level")}>
                  {LEVELS.map((l) => <option key={l}>{l}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="c-hours">Total hours</label>
                <input id="c-hours" type="number" min="1" value={form.hours} onChange={setField("hours")} />
              </div>
              <div className="field">
                <label htmlFor="c-icon">Emoji icon</label>
                <input id="c-icon" type="text" maxLength={4} value={form.icon} onChange={setField("icon")} />
              </div>
              <div className="field wide">
                <label htmlFor="c-color">Card colour</label>
                <select id="c-color" value={form.color} onChange={setField("color")}>
                  {COLORS.map((c) => <option key={c.value} value={c.value}>{c.name}</option>)}
                </select>
              </div>
            </div>
            <button type="submit" className="btn btn-primary">Add course</button>
          </form>
        </section>

        {/* ---------- Existing courses ---------- */}
        <section className="panel">
          <h2>Courses ({courses.length})</h2>
          {courses.map((c) => (
            <div className="admin-row" key={c.id}>
              <div>
                <strong>{c.icon} {c.title}</strong>
                <small>{c.category} · {c.level} · {c.lessons} lessons · {c.hours} hours</small>
              </div>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => deleteCourse(c)}>Delete</button>
            </div>
          ))}
        </section>

        {/* ---------- Lessons and videos ---------- */}
        <section className="panel">
          <h2>Lesson videos</h2>
          <div className="field">
            <label htmlFor="l-course">Course</label>
            <select id="l-course" value={selected} onChange={(e) => setSelected(e.target.value)}>
              <option value="">Choose a course…</option>
              {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>

          {selected && (
            <>
              {lessons.length === 0 && <p className="course-info">No lessons yet. Add the first one below. Lesson 1 is the free preview.</p>}
              {lessons.map((l) => (
                <div className="admin-row" key={l.id}>
                  <div>
                    <strong>{l.sort_order}. {l.title}</strong>
                    <small>{l.video_url}</small>
                  </div>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => deleteLesson(l)}>Delete</button>
                </div>
              ))}

              <form onSubmit={addLesson} noValidate style={{ marginTop: "1.2rem" }}>
                <div className="form-grid">
                  <div className="field">
                    <label htmlFor="l-title">Lesson title</label>
                    <input id="l-title" type="text" value={lessonForm.title} onChange={(e) => setLessonForm((f) => ({ ...f, title: e.target.value }))} />
                  </div>
                  <div className="field">
                    <label htmlFor="l-url">Video link</label>
                    <input id="l-url" type="url" placeholder="https://youtu.be/…" value={lessonForm.url} onChange={(e) => setLessonForm((f) => ({ ...f, url: e.target.value }))} />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary">Add lesson</button>
              </form>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
