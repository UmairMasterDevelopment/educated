"use client";
import { useState } from "react";

export default function Quiz({ courseId, quizzes }) {
  const [answers, setAnswers] = useState(Array(quizzes.length).fill(""));
  const [score, setScore] = useState(null);

  const submit = async () => {
    const userId = localStorage.getItem("userId");
    const res = await fetch("/api/quizzes/attempt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, courseId, answers }),
    });
    const data = await res.json();
    setScore(`${data.score} / ${data.total}`);
  };

  return (
    <div>
      {quizzes.map((q, i) => (
        <div key={i} className="mb-3">
          <p>{q.question}</p>
          {q.options.map((o, j) => (
            <label key={j} className="block">
              <input type="radio" name={`q${i}`} value={o} onChange={() => setAnswers(a => { a[i] = o; return [...a]; })} />
              {o}
            </label>
          ))}
        </div>
      ))}
      <button onClick={submit} className="bg-blue-600 text-white px-3 py-1 rounded">Submit</button>
      {score && <p className="mt-2 font-bold">Score: {score}</p>}
    </div>
  );
}
