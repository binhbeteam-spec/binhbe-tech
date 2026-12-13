"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export function LogoutButton() {
  const router = useRouter();
  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm font-medium transition-colors"
      style={{
        borderColor: "var(--border-strong)",
        color: "var(--text-main)",
      }}
    >
      <LogOut className="h-4 w-4" aria-hidden="true" />
      <span>Đăng xuất</span>
    </button>
  );
}
