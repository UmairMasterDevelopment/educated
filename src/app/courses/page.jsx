"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function BrowseCourses() {
  const [courses, setCourses] = useState([]);
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  useEffect(() => {
    fetch("/api/courses", {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then(res => res.json())
      .then(data => setCourses(Array.isArray(data) ? data : []))
      .catch(err => console.error(err));
  }, [token]);

  if (!courses.length) return <p className="p-6">No courses found.</p>;

  return (
    <div className="p-6 grid gap-6 md:grid-cols-2">
      {courses.map(c => (
        <Link key={c._id} href={`/courses/${c._id}`} className="border p-4 rounded shadow hover:shadow-lg transition">
          <img src={c.thumbnail} alt={c.title} className="w-full h-40 object-cover rounded mb-2"/>
          <h2 className="font-bold text-lg">{c.title}</h2>
          <p className="text-gray-600">${c.price}</p>
        </Link>
      ))}
    </div>
  );
}
