"use client";
import { useEffect, useState } from "react";

export default function Forum({ courseId }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");

  const fetchMessages = () => {
    fetch(`/api/discussions?courseId=${courseId}`)
      .then(r => r.json())
      .then(setMessages);
  };

  useEffect(fetchMessages, []);

  const send = async () => {
    const userId = localStorage.getItem("userId");
    await fetch("/api/discussions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId, userId, message: text }),
    });
    setText("");
    fetchMessages();
  };

  return (
    <div>
      <div className="space-y-2">
        {messages.map((m, i) => (
          <div key={i}><strong>{m.user.name}</strong>: {m.message}</div>
        ))}
      </div>
      <input value={text} onChange={e => setText(e.target.value)} className="border p-2 w-full" />
      <button onClick={send} className="bg-blue-600 text-white px-3 py-1 mt-2 rounded">Send</button>
    </div>
  );
}
