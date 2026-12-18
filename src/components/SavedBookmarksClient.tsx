"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, Trash2 } from "lucide-react";
import type { SavedBookmark } from "./ArticleReadingExperience";

const BOOKMARK_KEY = "binhbe_saved_articles_v1";

export function SavedBookmarksClient() {
  const [bookmarks, setBookmarks] = useState<SavedBookmark[]>([]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        const list = JSON.parse(localStorage.getItem(BOOKMARK_KEY) || "[]") as SavedBookmark[];
        if (Array.isArray(list)) setBookmarks(list);
      } catch {
        // Bỏ qua
      }
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  const removeBookmark = (id: number) => {
    setBookmarks((prev) => {
      const next = prev.filter((b) => b.id !== id);
      try {
        localStorage.setItem(BOOKMARK_KEY, JSON.stringify(next));
      } catch {
        // Bỏ qua
      }
      return next;
    });
  };

  return (
    <section
      className="rounded-lg border overflow-hidden"
      style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
    >
      <div
        className="border-b px-5 py-3.5 flex items-center gap-2 font-bold text-base"
        style={{ borderColor: "var(--border-line)" }}
      >
        <Bookmark className="h-4 w-4" style={{ color: "var(--brand-primary)" }} aria-hidden="true" />
        <span>Bài viết đã lưu đọc sau ({bookmarks.length})</span>
      </div>

      {bookmarks.length === 0 ? (
        <div className="p-6 text-sm" style={{ color: "var(--text-muted)" }}>
          Chưa có bài viết nào được lưu trên trình duyệt này. Bấm nút &ldquo;Lưu bài viết&rdquo; ở
          cuối mỗi bài Lab, AI hoặc Wiki để đánh dấu đọc lại nhanh.
        </div>
      ) : (
        <div className="divide-y" style={{ borderColor: "var(--border-line)" }}>
          {bookmarks.map((b) => (
            <div key={b.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-mono" style={{ color: "var(--text-soft)" }}>
                  /{b.section} · {b.category}
                </div>
                <Link href={`/${b.section}/${b.slug}`} className="font-semibold text-sm hover:underline block truncate">
                  {b.title}
                </Link>
              </div>
              <button
                type="button"
                onClick={() => removeBookmark(b.id)}
                aria-label={`Bỏ lưu ${b.title}`}
                className="rounded border p-1.5 text-red-700 shrink-0"
                style={{ borderColor: "var(--border-line)" }}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
