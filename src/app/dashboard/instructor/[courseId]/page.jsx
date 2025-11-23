"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function ManageCourse() {
  const { courseId } = useParams(); // <-- FIXED
  const [course, setCourse] = useState(null);
  const [video, setVideo] = useState({ title: "", file: null });
  const [pdf, setPdf] = useState({ title: "", file: null });
  const [quiz, setQuiz] = useState({ question: "", options: ["", "", "", ""], correctAnswer: "" });

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  // Fetch Course
  useEffect(() => {
    if (!courseId || !token) return;

    fetch(`/api/courses/${courseId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then(setCourse)
      .catch(console.error);
      
  }, [courseId, token]);

  // File Upload Helper
  const uploadFile = async (file, type) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", type);

    const res = await fetch("/api/upload", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    return await res.json();
  };

  const handleAddVideo = async () => {
  if (!video.file || !video.title) return alert("Video title & file required");
  const { url } = await uploadFile(video.file, "video");

  await fetch(`/api/courses/${courseId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ type: "video", data: { title: video.title, url } }),
  });

  alert("Video uploaded!");
  setVideo({ title: "", file: null });
};

const handleAddPDF = async () => {
  if (!pdf.file || !pdf.title) return alert("PDF title & file required");
  const { url } = await uploadFile(pdf.file, "pdf");

  await fetch(`/api/courses/${courseId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ type: "pdf", data: { title: pdf.title, url, type: "pdf" } }),
  });

  alert("PDF uploaded!");
  setPdf({ title: "", file: null });
};

const handleAddQuiz = async () => {
  if (!quiz.question || !quiz.correctAnswer) return alert("Quiz question & answer required");

  await fetch(`/api/courses/${courseId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ type: "quiz", data: quiz }),
  });

  alert("Quiz added!");
  setQuiz({ question: "", options: ["", "", "", ""], correctAnswer: "" });
};

  if (!course) return <p>Loading...</p>;

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <h2 className="text-2xl font-bold mb-4">Manage Course: {course.title}</h2>

      {/* Upload Video */}
      <div className="border p-4 rounded-xl">
        <h3 className="font-semibold mb-2">🎥 Upload Lecture</h3>
        <input type="text" placeholder="Video title" onChange={(e) => setVideo({ ...video, title: e.target.value })} className="border p-2 w-full mb-2" />
        <input type="file" accept="video/*" onChange={(e) => setVideo({ ...video, file: e.target.files[0] })} className="mb-2" />
        <button onClick={handleAddVideo} className="bg-blue-600 text-white px-3 py-1 rounded">Upload Video</button>
      </div>

      {/* Upload PDF */}
      <div className="border p-4 rounded-xl">
        <h3 className="font-semibold mb-2">📘 Upload Resource (PDF)</h3>
        <input type="text" placeholder="PDF title" onChange={(e) => setPdf({ ...pdf, title: e.target.value })} className="border p-2 w-full mb-2" />
        <input type="file" accept="application/pdf" onChange={(e) => setPdf({ ...pdf, file: e.target.files[0] })} className="mb-2" />
        <button onClick={handleAddPDF} className="bg-green-600 text-white px-3 py-1 rounded">Upload PDF</button>
      </div>

      {/* Add Quiz */}
      <div className="border p-4 rounded-xl">
        <h3 className="font-semibold mb-2">🧠 Add Quiz Question</h3>
        <input type="text" placeholder="Question" onChange={(e) => setQuiz({ ...quiz, question: e.target.value })} className="border p-2 w-full mb-2" />

        {quiz.options.map((opt, i) => (
          <input key={i} type="text" placeholder={`Option ${i + 1}`} className="border p-2 w-full mb-1"
            onChange={(e) => {
              const updatedOptions = [...quiz.options];
              updatedOptions[i] = e.target.value;
              setQuiz({ ...quiz, options: updatedOptions });
            }}
          />
        ))}

        <input type="text" placeholder="Correct answer" onChange={(e) => setQuiz({ ...quiz, correctAnswer: e.target.value })} className="border p-2 w-full mb-2" />
        <button onClick={handleAddQuiz} className="bg-purple-600 text-white px-3 py-1 rounded">Add Quiz</button>
      </div>
    </div>
  );
}
