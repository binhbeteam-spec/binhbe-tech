"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import type { ArticleRecord } from "@/lib/types";

export function SectionListClient({
  articles,
  basePath,
  searchPlaceholder,
}: {
  articles: ArticleRecord[];
  basePath: "/ai" | "/wiki";
  searchPlaceholder: string;
}) {
  const [category, setCategory] = useState("Tất cả");
  const [query, setQuery] = useState("");

  const categories = useMemo(() => {
    const set = new Set<string>(["Tất cả"]);
    for (const a of articles) {
      if (a.category) set.add(a.category);
    }
    return Array.from(set);
  }, [articles]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      if (category !== "Tất cả" && a.category !== category) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [articles, category, query]);

  return (
    <div className="space-y-6">
      <div
        className="flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-lg border p-3.5"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-line)",
        }}
      >
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className="rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: active ? "var(--brand-primary)" : "var(--bg-surface)",
                  color: active ? "#ffffff" : "var(--text-muted)",
                  borderColor: active ? "var(--brand-primary)" : "var(--border-line)",
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search
            className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2"
            style={{ color: "var(--text-soft)" }}
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label={searchPlaceholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full rounded-md border pl-9 pr-3 py-1.5 text-sm"
            style={{
              backgroundColor: "var(--bg-canvas)",
              borderColor: "var(--border-strong)",
            }}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div
          className="rounded-lg border p-10 text-center text-sm"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-line)",
            color: "var(--text-muted)",
          }}
        >
          Chưa có bài viết phù hợp với bộ lọc hiện tại.
        </div>
      ) : (
        <div
          className="rounded-lg border divide-y"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-line)",
          }}
        >
          {filtered.map((item) => (
            <article key={item.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span
                    className="rounded border px-2 py-0.5 font-semibold"
                    style={{
                      backgroundColor: "var(--bg-subtle)",
                      borderColor: "var(--border-line)",
                    }}
                  >
                    {item.category}
                  </span>
                  {item.meta.difficulty && (
                    <span className="font-mono" style={{ color: "var(--text-soft)" }}>
                      Độ khó: {item.meta.difficulty}
                    </span>
                  )}
                  {item.meta.fixMinutes && (
                    <span className="font-mono" style={{ color: "var(--status-ok)" }}>
                      Xử lý ~{item.meta.fixMinutes}
                    </span>
                  )}
                  {item.meta.downloadFilename && (
                    <span className="font-mono" style={{ color: "var(--brand-primary)" }}>
                      Kèm tệp: {item.meta.downloadFilename}
                    </span>
                  )}
                </div>

                <Link
                  href={`${basePath}/${item.slug}`}
                  className="text-lg font-bold hover:underline block"
                >
                  {item.title}
                </Link>

                <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  {item.summary}
                </p>
              </div>

              <Link
                href={`${basePath}/${item.slug}`}
                className="rounded-md border px-3.5 py-2 text-xs font-semibold shrink-0 self-start sm:self-center"
                style={{
                  borderColor: "var(--border-strong)",
                  color: "var(--text-main)",
                }}
              >
                Xem chi tiết
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
