"use client";

import React, { useState } from "react";
import { KeyRound } from "lucide-react";

export function PasswordChangeCard() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setDone(false);

    if (newPassword.length < 6) {
      setError("Mật khẩu mới cần tối thiểu 6 ký tự.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Mật khẩu nhập lại không khớp.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Đổi mật khẩu thất bại.");
        return;
      }
      setDone(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      setError("Lỗi kết nối máy chủ.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border p-5 space-y-3.5"
      style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
    >
      <h2 className="font-bold text-base flex items-center gap-2">
        <KeyRound className="h-4 w-4" style={{ color: "var(--brand-primary)" }} aria-hidden="true" />
        <span>Đổi mật khẩu tài khoản</span>
      </h2>

      {error && (
        <div
          role="alert"
          className="rounded border px-3 py-2 text-xs font-semibold"
          style={{ borderColor: "var(--status-err)", backgroundColor: "#fef2f2", color: "#991b1b" }}
        >
          {error}
        </div>
      )}
      {done && (
        <div
          role="status"
          className="rounded border px-3 py-2 text-xs font-semibold"
          style={{ borderColor: "var(--status-ok)", backgroundColor: "#f0fdf4", color: "#14532d" }}
        >
          Đã cập nhật mật khẩu thành công.
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label htmlFor="pw-cur" className="block text-xs font-semibold mb-1">
            Mật khẩu hiện tại
          </label>
          <input
            id="pw-cur"
            type="password"
            required
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full rounded-md border px-3 py-2 text-sm"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
          />
        </div>
        <div>
          <label htmlFor="pw-new" className="block text-xs font-semibold mb-1">
            Mật khẩu mới
          </label>
          <input
            id="pw-new"
            type="password"
            required
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full rounded-md border px-3 py-2 text-sm"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
          />
        </div>
        <div>
          <label htmlFor="pw-confirm" className="block text-xs font-semibold mb-1">
            Nhập lại mật khẩu mới
          </label>
          <input
            id="pw-confirm"
            type="password"
            required
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full rounded-md border px-3 py-2 text-sm"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="rounded-md px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
        style={{ backgroundColor: "var(--brand-primary)" }}
      >
        {saving ? "Đang cập nhật..." : "Cập nhật mật khẩu"}
      </button>
    </form>
  );
}
