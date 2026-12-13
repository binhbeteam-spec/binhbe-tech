"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function DangNhapPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { username, password }
          : { username, display_name: displayName, email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { error?: string; user?: { role: string } };
      if (!res.ok || !data.user) {
        setError(data.error || "Thao tác không thành công.");
        return;
      }

      if (data.user.role === "admin" || data.user.role === "moderator") {
        router.push("/admin");
      } else {
        router.push("/tai-khoan");
      }
      router.refresh();
    } catch {
      setError("Không thể kết nối máy chủ.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div
        className="rounded-lg border p-6 space-y-5"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-line)",
        }}
      >
        <div className="space-y-1">
          <h1 className="text-xl font-bold" style={{ color: "var(--text-main)" }}>
            {mode === "login" ? "Đăng nhập binhbe.tech" : "Đăng ký tài khoản cộng tác"}
          </h1>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            {mode === "login"
              ? "Đăng nhập để lưu nháp, chỉnh sửa bài viết hoặc quản trị nội dung."
              : "Tạo tài khoản miễn phí để viết bài đóng góp và theo dõi trạng thái duyệt."}
          </p>
        </div>

        <div
          className="grid grid-cols-2 rounded-md p-1 border"
          style={{
            backgroundColor: "var(--bg-subtle)",
            borderColor: "var(--border-line)",
          }}
        >
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className="rounded py-1.5 text-sm font-semibold transition-colors"
            style={{
              backgroundColor: mode === "login" ? "var(--bg-surface)" : "transparent",
              color: mode === "login" ? "var(--text-main)" : "var(--text-muted)",
            }}
          >
            Đăng nhập
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className="rounded py-1.5 text-sm font-semibold transition-colors"
            style={{
              backgroundColor: mode === "register" ? "var(--bg-surface)" : "transparent",
              color: mode === "register" ? "var(--text-main)" : "var(--text-muted)",
            }}
          >
            Đăng ký
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-md border px-3 py-2.5 text-sm font-medium"
            style={{
              borderColor: "var(--status-err)",
              backgroundColor: "#fef2f2",
              color: "#991b1b",
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="auth-username" className="block text-sm font-medium mb-1">
              Tên đăng nhập
            </label>
            <input
              id="auth-username"
              name="username"
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="vd: minh_fco"
              className="w-full rounded-md border px-3 py-2 text-sm"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-strong)",
              }}
            />
          </div>

          {mode === "register" && (
            <>
              <div>
                <label htmlFor="auth-display" className="block text-sm font-medium mb-1">
                  Tên hiển thị trên bài viết
                </label>
                <input
                  id="auth-display"
                  name="display_name"
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="vd: Minh Nguyễn"
                  className="w-full rounded-md border px-3 py-2 text-sm"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-strong)",
                  }}
                />
              </div>

              <div>
                <label htmlFor="auth-email" className="block text-sm font-medium mb-1">
                  Email (không bắt buộc)
                </label>
                <input
                  id="auth-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@domain.com"
                  className="w-full rounded-md border px-3 py-2 text-sm"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-strong)",
                  }}
                />
              </div>
            </>
          )}

          <div>
            <label htmlFor="auth-password" className="block text-sm font-medium mb-1">
              Mật khẩu
            </label>
            <input
              id="auth-password"
              name="password"
              type="password"
              required
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Tối thiểu 6 ký tự"
              className="w-full rounded-md border px-3 py-2 text-sm"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-strong)",
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md px-4 py-2.5 text-sm font-semibold text-white transition-colors disabled:opacity-50"
            style={{ backgroundColor: "var(--brand-primary)" }}
          >
            {loading
              ? "Đang xử lý..."
              : mode === "login"
                ? "Đăng nhập"
                : "Tạo tài khoản và tiếp tục"}
          </button>
        </form>

        <div className="pt-2 border-t text-xs text-center" style={{ borderColor: "var(--border-line)", color: "var(--text-muted)" }}>
          Không muốn tạo tài khoản? Bạn vẫn có thể{" "}
          <Link href="/viet-bai" className="underline font-semibold" style={{ color: "var(--brand-primary)" }}>
            gửi bài đóng góp trực tiếp
          </Link>{" "}
          với tên tác giả tự chọn.
        </div>
      </div>
    </div>
  );
}
