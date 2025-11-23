"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function ProtectedRoute({ role, children }) {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return router.push("/login");

    const payload = JSON.parse(atob(token.split(".")[1]));
    if (!role.includes(payload.role)) return router.push("/login");
    setAllowed(true);
  }, [role, router]);

  if (!allowed) return <p className="p-6">Checking permissions...</p>;
  return <>{children}</>;
}
