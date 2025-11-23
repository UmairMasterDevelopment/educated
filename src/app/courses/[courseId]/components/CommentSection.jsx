// src/app/courses/[courseId]/components/CommentSection.jsx
"use client";
import { useState } from "react";

export default function CommentSection({ video, onPostComment }) {
  const [text, setText] = useState("");

  if (!video) return null;

  const handlePost = async () => {
    if (!text.trim()) return;
    await onPostComment(text.trim());
    setText("");
  };

  return (
    <div className="mt-4">
      <h4 className="font-semibold">Comments ({(video.comments || []).length})</h4>

      <div className="mt-2">
        <textarea value={text} onChange={(e) => setText(e.target.value)} className="w-full border p-2 rounded" rows={2} />
        <div className="flex justify-end mt-2">
          <button onClick={handlePost} className="bg-green-600 text-white px-4 py-1 rounded">Post</button>
        </div>
      </div>

      <ul className="mt-3 space-y-2">
        {(video.comments || []).map((c, i) => (
          <li key={i} className="p-2 bg-gray-50 rounded">
            <div className="text-sm">{c.text}</div>
            <div className="text-xs text-gray-400">{new Date(c.createdAt).toLocaleString()}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}
