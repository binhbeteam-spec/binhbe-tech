"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Moon, PenSquare, ShieldCheck, Sun, User, X } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import type { UserRecord } from "@/lib/types";

const NAV_ITEMS = [
  { href: "/tools", label: "Công cụ" },
  { href: "/lab", label: "Tech Lab" },
  { href: "/ai", label: "AI & Tự động" },
  { href: "/wiki", label: "Tech Wiki" },
  { href: "/setup", label: "Góc làm việc" },
  { href: "/partner", label: "Hợp tác" },
];

export function SiteHeader({ user }: { user: UserRecord | null }) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isStaff = user?.role === "admin" || user?.role === "moderator";

  return (
    <header
      className="sticky top-0 z-40 border-b"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-line)",
      }}
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-6 min-w-0">
          <Link
            href="/"
            className="flex items-center gap-2 font-bold tracking-tight text-base whitespace-nowrap"
            style={{ color: "var(--text-main)" }}
          >
            <span
              className="inline-flex h-7 items-center rounded border px-2 font-mono text-xs font-bold"
              style={{
                backgroundColor: "var(--brand-primary)",
                borderColor: "var(--brand-primary)",
                color: "#ffffff",
              }}
            >
              BB
            </span>
            <span>binhbe.tech</span>
          </Link>

          <nav className="hidden lg:flex items-center gap-1" aria-label="Điều hướng chính">
            {NAV_ITEMS.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(`${item.href}/`));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-md px-3 py-1.5 text-sm font-medium transition-colors whitespace-nowrap"
                  style={{
                    color: active ? "var(--brand-primary)" : "var(--text-muted)",
                    backgroundColor: active ? "var(--brand-tint)" : "transparent",
                  }}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/viet-bai"
            className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-semibold text-white transition-colors"
            style={{ backgroundColor: "var(--brand-primary)" }}
          >
            <PenSquare className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Viết bài</span>
          </Link>

          {isStaff && (
            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-sm font-medium transition-colors"
              style={{
                borderColor: "var(--border-line)",
                color: "var(--text-main)",
              }}
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Quản trị</span>
            </Link>
          )}

          <Link
            href={user ? "/tai-khoan" : "/dang-nhap"}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-sm font-medium transition-colors"
            style={{
              borderColor: "var(--border-line)",
              color: "var(--text-main)",
            }}
          >
            <User className="h-4 w-4" aria-hidden="true" />
            <span>{user ? user.display_name : "Đăng nhập"}</span>
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "light" ? "Chuyển sang giao diện tối" : "Chuyển sang giao diện sáng"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border transition-colors"
            style={{
              borderColor: "var(--border-line)",
              color: "var(--text-muted)",
            }}
          >
            {theme === "light" ? (
              <Moon className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Đóng menu" : "Mở menu"}
            aria-expanded={mobileOpen}
            className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-md border"
            style={{
              borderColor: "var(--border-line)",
              color: "var(--text-main)",
            }}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          className="lg:hidden border-t px-4 py-3 space-y-1"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-line)",
          }}
        >
          {NAV_ITEMS.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="block rounded-md px-3 py-2 text-sm font-medium"
                style={{
                  color: active ? "var(--brand-primary)" : "var(--text-main)",
                  backgroundColor: active ? "var(--brand-tint)" : "transparent",
                }}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="pt-2 mt-2 border-t flex flex-wrap gap-2" style={{ borderColor: "var(--border-line)" }}>
            <Link
              href={user ? "/tai-khoan" : "/dang-nhap"}
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-sm font-medium"
              style={{ borderColor: "var(--border-line)" }}
            >
              <User className="h-4 w-4" aria-hidden="true" />
              <span>{user ? user.display_name : "Đăng nhập / Đăng ký"}</span>
            </Link>
            {isStaff && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-sm font-medium"
                style={{ borderColor: "var(--border-line)" }}
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Quản trị &amp; Duyệt bài</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
