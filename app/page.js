import Link from "next/link";
import Quiz from "../components/Quiz";
import Courses from "../components/Courses";
import JoinForm from "../components/JoinForm";

export default function Home() {
  return (
    <main id="top">
      {/* ---------- Hero ---------- */}
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <h1>Learn something useful in 20 minutes a day.</h1>
            <p className="lead">
              Short video lessons, hands-on practice and quick quizzes in programming, data, design,
              business and languages. Pick a goal and keep a streak going.
            </p>
            <div className="hero-actions">
              <Link href="/#courses" className="btn btn-primary btn-lg">Browse courses</Link>
              <Link href="/#quiz" className="btn btn-outline btn-lg">Try a sample quiz</Link>
            </div>
            <p className="hero-note">Free to start. No card needed.</p>
          </div>

          <Quiz />
        </div>
      </section>

      {/* ---------- Stats ---------- */}
      <section className="stats" aria-label="Learnloop in numbers">
        <div className="container stats-row">
          <div><strong>120,000+</strong><span>active learners</span></div>
          <div><strong>450</strong><span>short courses</span></div>
          <div><strong>4.8 / 5</strong><span>average course rating</span></div>
          <div><strong>85+</strong><span>expert instructors</span></div>
        </div>
      </section>

      {/* ---------- Courses (from the database) ---------- */}
      <Courses />

      {/* ---------- How it works ---------- */}
      <section className="section section-tint" id="how">
        <div className="container how">
          <div className="section-head left">
            <h2>From first lesson to finished project</h2>
            <p>A simple path that keeps you moving, even on busy days.</p>
          </div>

          <ol className="steps">
            <li>
              <span className="step-num">1</span>
              <div>
                <h3>Pick a goal</h3>
                <p>Choose a topic and a daily time. We build a weekly plan around it.</p>
              </div>
            </li>
            <li>
              <span className="step-num">2</span>
              <div>
                <h3>Learn in short lessons</h3>
                <p>Watch a 5–10 minute video, then practise right away with a quiz or exercise.</p>
              </div>
            </li>
            <li>
              <span className="step-num">3</span>
              <div>
                <h3>Build and get certified</h3>
                <p>Finish a small project for each course and add the certificate to your profile.</p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      {/* ---------- Reviews ---------- */}
      <section className="section" id="reviews">
        <div className="container">
          <div className="section-head">
            <h2>What learners say</h2>
          </div>
          <div className="reviews">
            <blockquote className="review review-big">
              <p>
                I had tried to learn Python three times and quit each time. The 10-minute lessons
                finally made it stick, and I built my first script in week two.
              </p>
              <footer>Ananya R., final-year engineering student</footer>
            </blockquote>
            <blockquote className="review">
              <p>The quizzes after every lesson are what keep me honest. I know exactly what I haven’t understood yet.</p>
              <footer>Rahul M., analyst</footer>
            </blockquote>
            <blockquote className="review">
              <p>I finished the UI design course on my commute. The project feedback was specific and useful.</p>
              <footer>Meera S., freelance designer</footer>
            </blockquote>
          </div>
        </div>
      </section>

      {/* ---------- Newsletter (saves to the database) ---------- */}
      <section className="join" id="join">
        <div className="container join-inner">
          <div>
            <h2>Get a free weekly study plan</h2>
            <p>One short email a week with what to learn next. Unsubscribe any time.</p>
          </div>
          <JoinForm />
        </div>
      </section>
    </main>
  );
}
