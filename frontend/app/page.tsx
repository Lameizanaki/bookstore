"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("bookstore_token");
    router.replace(token ? "/books" : "/login");
  }, [router]);

  return <div className="p-6 text-sm text-gray-600">Redirecting...</div>;
}
