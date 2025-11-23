"use client";
import { useState } from "react";

export default function AddCourse() {
  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    category: "",
  });
  const [thumbnail, setThumbnail] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let thumbnailUrl = "";
      if (thumbnail) {
        const formData = new FormData();
        formData.append("file", thumbnail);
        const res = await fetch("/api/upload", { method: "POST", body: formData });
        const data = await res.json();

        if (!res.ok) throw new Error(data.message || "Upload failed");
        thumbnailUrl = data.url;
      }

      const token = localStorage.getItem("token");
      const res = await fetch("/api/courses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ...form, thumbnail: thumbnailUrl }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Course creation failed");
      }

      alert("✅ Course Created Successfully!");
      setForm({ title: "", description: "", price: "", category: "" });
      setThumbnail(null);
    } catch (err) {
      alert("❌ " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-6 rounded-2xl shadow">
      <h2 className="text-xl font-bold mb-4">Create New Course</h2>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input name="title" placeholder="Title" className="w-full border p-2" onChange={handleChange} value={form.title} />
        <textarea name="description" placeholder="Description" className="w-full border p-2" onChange={handleChange} value={form.description} />
        <input name="price" placeholder="Price" type="number" className="w-full border p-2" onChange={handleChange} value={form.price} />
        <input name="category" placeholder="Category" className="w-full border p-2" onChange={handleChange} value={form.category} />
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setThumbnail(e.target.files[0])}
          className="block w-full border p-2"
        />
        <button
          disabled={loading}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          {loading ? "Creating..." : "Create Course"}
        </button>
      </form>
    </div>
  );
}
