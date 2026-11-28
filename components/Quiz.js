"use client";

import { useState } from "react";

const questions = [
  {
    subject: "Python basics",
    q: "What does len([4, 8, 15]) return?",
    options: ["2", "3", "15", "An error"],
    answer: 1,
    why: "len() counts the items in the list. There are three.",
  },
  {
    subject: "Web basics",
    q: "Which CSS property changes the text colour?",
    options: ["font-style", "text-color", "color", "foreground"],
    answer: 2,
    why: "color sets the text colour. background-color sets the background.",
  },
  {
    subject: "Data skills",
    q: "Which SQL keyword keeps only the rows that match a condition?",
    options: ["WHERE", "GROUP", "ORDER", "JOIN"],
    answer: 0,
    why: "WHERE filters rows before they are returned.",
  },
];

export default function Quiz() {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [streak, setStreak] = useState(0);

  const item = questions[index];
  const answered = picked !== null;

  function choose(i) {
    if (answered) return;
    setPicked(i);
    setStreak(i === item.answer ? streak + 1 : 0);
  }

  function next() {
    setIndex((index + 1) % questions.length);
    setPicked(null);
  }

  let feedback = "Pick an answer.";
  if (answered) {
    feedback = (picked === item.answer ? "Correct. " : "Not quite. ") + item.why;
  }

  return (
    <div className="quiz" id="quiz" aria-live="polite">
      <div className="quiz-top">
        <span className="quiz-subject">{item.subject}</span>
        <span className="quiz-streak">Streak: <strong>{streak}</strong></span>
      </div>

      <h2 className="quiz-question">{item.q}</h2>

      <div className="quiz-options">
        {item.options.map((text, i) => {
          let cls = "quiz-option";
          if (answered && i === item.answer) cls += " correct";
          else if (answered && i === picked) cls += " wrong";
          return (
            <button key={text} type="button" className={cls} disabled={answered} onClick={() => choose(i)}>
              {text}
            </button>
          );
        })}
      </div>

      <p className="quiz-feedback">{feedback}</p>
      {answered && (
        <button type="button" className="btn btn-primary quiz-next" onClick={next}>
          Next question
        </button>
      )}
    </div>
  );
}
