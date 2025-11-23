"use client";
import { useState } from "react";
import axios from "axios";

export default function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [msg, setMsg] = useState("");

  const handleRegister = async () => {
    try {
      const res = await axios.post("/api/auth/register", form);
      setMsg(res.data.message);
      window.location.href = "/auth/login";
    } catch (err) {
      setMsg(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-gray-100">
      <div className="p-6 bg-white shadow-lg rounded-lg w-96">
        <h2 className="text-2xl font-semibold mb-4 text-center">Register</h2>
        <input type="text" placeholder="Name" className="w-full border p-2 mb-3 rounded"
          onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input type="email" placeholder="Email" className="w-full border p-2 mb-3 rounded"
          onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input type="password" placeholder="Password" className="w-full border p-2 mb-4 rounded"
          onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <button onClick={handleRegister} className="w-full bg-blue-600 text-white py-2 rounded">
          Register
        </button>
        {msg && <p className="text-center text-sm mt-2">{msg}</p>}
      </div>
    </div>
  );
}
