"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function Navbar() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    // Decode JWT to get role and user info (optional: fetch from backend)
    const payload = JSON.parse(atob(token.split(".")[1]));
    setUser({ role: payload.role, name: payload.name, id: payload.id });
  }, []);

  if (!user) return null; // hide nav if not logged in

  return (
    <nav className="bg-gray-800 text-white p-4 flex justify-between items-center">
      <Link href="/" className="font-bold text-xl">Learning Platform</Link>
      <div className="flex gap-4">
        {user.role === "admin" && <Link href="/dashboard/admin">Admin Dashboard</Link>}
        {user.role === "instructor" && <Link href="/dashboard/instructor">Instructor Dashboard</Link>}
        {user.role === "user" && <Link href="/dashboard">My Courses</Link>}
        <button onClick={() => { localStorage.removeItem("token"); window.location.reload(); }}>Logout</button>
      </div>
    </nav>
  );
}
