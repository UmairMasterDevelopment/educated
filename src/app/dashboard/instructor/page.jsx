"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import ManageCourse from "./managecourse/page";
import AddCourse from "./add-course/page";

export default function InstructorDashboard() {
  const [courses, setCourses] = useState([]);
  const [editingCourse, setEditingCourse] = useState(null);
  const [token, setToken] = useState(null);

  useEffect(() => {
    const t = localStorage.getItem("token");
    if (t) setToken(t);
  }, []);

  const fetchCourses = async () => {
    if (!token) return;
    try {
      const res = await fetch("/api/courses?role=instructor", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setCourses(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Fetch courses error:", err);
    }
  };

  useEffect(() => {
    if (token) fetchCourses();
  }, [token]);

  const handleDelete = async (id) => {
    if (!confirm("Delete this course?")) return;
    await fetch(`/api/courses?id=${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchCourses();
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold mb-4">🎓 Instructor Dashboard</h1>

      <AddCourse onSuccess={fetchCourses} />

      {courses.length === 0 && <p>No courses created yet.</p>}

      <div className="grid md:grid-cols-2 gap-6">
        {courses.map((course) => (
          <div key={course._id} className="border rounded-xl p-4 shadow hover:shadow-md">
            <h2 className="text-xl font-semibold">{course.title}</h2>
            <p>{course.description}</p>
            <p>💲{course.price}</p>
            <p className="text-sm text-gray-500">{course.category}</p>

            <div className="flex gap-2 mt-2">
              <button
                onClick={() => setEditingCourse(course._id)}
                className="bg-yellow-500 text-white px-3 py-1 rounded"
              >
                Manage
              </button>
              <button
                onClick={() => handleDelete(course._id)}
                className="bg-red-600 text-white px-3 py-1 rounded"
              >
                Delete
              </button>
            </div>

            {editingCourse === course._id && (
              <ManageCourse key={course._id} courseId={course._id} onClose={() => setEditingCourse(null)} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
