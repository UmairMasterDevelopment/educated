"use client";
import { useEffect, useState } from "react";

export default function ManageCourse({ courseId, onClose }) {
  const [course, setCourse] = useState(null);
  const [video, setVideo] = useState({ title: "", file: null });
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  useEffect(() => {
    if (!courseId || !token) return;
    fetch(`/api/courses/${courseId}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(setCourse)
      .catch(console.error);
  }, [courseId, token]);

  const uploadFile = async (file, type) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", type);
    const res = await fetch("/api/upload", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: formData });
    return await res.json();
  };

  const handleAddVideo = async () => {
  if (!video.title || !video.file) return alert("Title & file required");

  // Upload to server
  const { url } = await uploadFile(video.file, "video");

  // Add video to course
  const res = await fetch(`/api/courses/${courseId}/videos`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ title: video.title, url }),
  });

  if (!res.ok) return alert("Failed to add video");

  // Refresh videos
  const updatedVideos = await fetch(`/api/courses/${courseId}/videos`, {
    headers: { Authorization: `Bearer ${token}` },
  }).then(r => r.json());

  setCourse(prev => ({ ...prev, videos: updatedVideos }));
  setVideo({ title: "", file: null });
};


  if (!course) return <p>Loading...</p>;

  return (
    <div className="mt-4 border p-4 rounded-xl">
      <h3 className="font-semibold mb-2">Manage Course: {course.title}</h3>
      <input type="text" placeholder="Video title" onChange={e => setVideo({ ...video, title: e.target.value })} className="border p-2 w-full mb-2" />
      <input type="file" accept="video/*" onChange={e => setVideo({ ...video, file: e.target.files[0] })} className="mb-2" />
      <button onClick={handleAddVideo} className="bg-blue-600 text-white px-3 py-1 rounded">Upload Video</button>
      <button onClick={onClose} className="bg-gray-400 text-white px-3 py-1 rounded ml-2">Close</button>

      <div className="mt-4 space-y-2">
        <h4 className="font-semibold">Videos:</h4>
        {course.videos?.map(v => (
          <div key={v._id} className="flex justify-between items-center p-2 border rounded">
            <span>{v.title} (Views: {v.views || 0}, Likes: {v.likes?.length || 0})</span>
          </div>
        ))}
      </div>
    </div>
  );
}
