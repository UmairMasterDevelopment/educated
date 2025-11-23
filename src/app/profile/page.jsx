"use client";
import { useState, useEffect } from "react";
import axios from "axios";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    axios.get("/api/user/profile")
      .then(res => {
        setUser(res.data.user);
        setName(res.data.user.name);
      })
      .catch(() => window.location.href = "/login");
  }, []);

  const updateProfile = async () => {
    try {
      const res = await axios.put("/api/user/update", { name });
      setMsg(res.data.message);
      setUser(res.data.user);
    } catch {
      setMsg("Failed to update profile");
    }
  };

  const deleteProfile = async () => {
    if (confirm("Are you sure?")) {
      await axios.delete("/api/user/delete");
      window.location.href = "/login";
    }
  };

  if (!user) return <p className="text-center mt-10">Loading...</p>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Profile</h1>
      <p>Email: {user.email}</p>
      <input value={name} onChange={(e)=>setName(e.target.value)} className="border p-2 mt-3 rounded"/>
      <button onClick={updateProfile} className="bg-green-600 text-white px-4 py-2 rounded ml-2">Update</button>
      <button onClick={deleteProfile} className="bg-red-600 text-white px-4 py-2 rounded ml-2">Delete</button>
      {msg && <p className="mt-3">{msg}</p>}
    </div>
  );
}
