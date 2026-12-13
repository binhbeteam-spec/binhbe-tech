"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeftRight, Search, X } from "lucide-react";
import type { ArticleRecord } from "@/lib/types";

export function LabExplorerClient({ articles }: { articles: ArticleRecord[] }) {
  const [category, setCategory] = useState("Tất cả");
  const [query, setQuery] = useState("");
  const [compareIds, setCompareIds] = useState<number[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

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

  const toggleCompare = (id: number) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const comparedItems = articles.filter((a) => compareIds.includes(a.id));

  return (
    <div className="space-y-6">
      {/* Bộ lọc & Tìm kiếm */}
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
            aria-label="Tìm thiết bị trong Tech Lab"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm tay cầm, Elgato, SSD..."
            className="w-full rounded-md border pl-9 pr-3 py-1.5 text-sm"
            style={{
              backgroundColor: "var(--bg-canvas)",
              borderColor: "var(--border-strong)",
            }}
          />
        </div>
      </div>

      {/* Thanh so sánh 2 sản phẩm */}
      {compareIds.length > 0 && (
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-3"
          style={{
            backgroundColor: "var(--brand-tint)",
            borderColor: "var(--brand-primary)",
          }}
        >
          <div className="text-sm font-medium">
            Đang chọn so sánh ({compareIds.length}/2):{" "}
            <strong>{comparedItems.map((c) => c.meta.productName || c.title).join("  vs  ")}</strong>
          </div>
          <div className="flex items-center gap-2">
            {compareIds.length === 2 && (
              <button
                type="button"
                onClick={() => setShowCompareModal(true)}
                className="inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold text-white"
                style={{ backgroundColor: "var(--brand-primary)" }}
              >
                <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                <span>So sánh trực tiếp</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="rounded-md border px-2.5 py-1.5 text-xs font-medium bg-white/80 dark:bg-black/20"
            >
              Bỏ chọn
            </button>
          </div>
        </div>
      )}

      {/* Danh sách bài Lab */}
      {filtered.length === 0 ? (
        <div
          className="rounded-lg border p-10 text-center text-sm"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-line)",
            color: "var(--text-muted)",
          }}
        >
          Không tìm thấy bài đánh giá nào phù hợp. Hãy thử xóa từ khóa tìm kiếm.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const selected = compareIds.includes(item.id);
            const hasLog = (item.meta.durabilityLogs?.length || 0) > 0;
            return (
              <article
                key={item.id}
                className="rounded-lg border p-5 flex flex-col justify-between gap-4"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: selected ? "var(--brand-primary)" : "var(--border-line)",
                }}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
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
                      {hasLog && (
                        <span
                          className="rounded border px-2 py-0.5 font-semibold"
                          style={{
                            borderColor: "#bbf7d0",
                            backgroundColor: "#f0fdf4",
                            color: "#166534",
                          }}
                        >
                          Có nhật ký kiểm chứng
                        </span>
                      )}
                    </div>

                    {typeof item.meta.scoreOverall === "number" && (
                      <span
                        className="font-mono text-sm font-bold tabular-nums px-2 py-0.5 rounded border"
                        style={{
                          borderColor: "var(--border-strong)",
                          color: "var(--brand-primary)",
                        }}
                      >
                        {item.meta.scoreOverall.toFixed(1)} / 10
                      </span>
                    )}
                  </div>

                  <div>
                    <Link
                      href={`/lab/${item.slug}`}
                      className="text-lg font-bold leading-snug hover:underline block"
                    >
                      {item.title}
                    </Link>
                    <p className="mt-1.5 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                      {item.summary}
                    </p>
                  </div>

                  {item.meta.priceRange && (
                    <div className="text-xs font-mono" style={{ color: "var(--text-soft)" }}>
                      Tầm giá: {item.meta.priceRange} · Tác giả: {item.author_name}
                    </div>
                  )}
                </div>

                <div
                  className="pt-3 border-t flex flex-wrap items-center justify-between gap-2"
                  style={{ borderColor: "var(--border-line)" }}
                >
                  <button
                    type="button"
                    onClick={() => toggleCompare(item.id)}
                    className="inline-flex items-center gap-1.5 rounded border px-2.5 py-1.5 text-xs font-medium"
                    style={{
                      borderColor: selected ? "var(--brand-primary)" : "var(--border-line)",
                      color: selected ? "var(--brand-primary)" : "var(--text-muted)",
                    }}
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{selected ? "Đã chọn so sánh" : "Chọn so sánh"}</span>
                  </button>

                  <Link
                    href={`/lab/${item.slug}`}
                    className="text-xs font-semibold hover:underline"
                    style={{ color: "var(--brand-primary)" }}
                  >
                    Đọc chi tiết
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Cửa sổ so sánh 2 sản phẩm */}
      {showCompareModal && comparedItems.length === 2 && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55"
          role="dialog"
          aria-modal="true"
          aria-label="So sánh hai thiết bị"
        >
          <div
            className="w-full max-w-4xl max-h-[88vh] overflow-y-auto rounded-lg border p-5 space-y-4"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-strong)",
            }}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: "var(--border-line)" }}>
              <h2 className="text-lg font-bold">Bảng đối chiếu trực tiếp</h2>
              <button
                type="button"
                onClick={() => setShowCompareModal(false)}
                aria-label="Đóng bảng so sánh"
                className="rounded border p-1.5"
                style={{ borderColor: "var(--border-line)" }}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr>
                    <th className="border p-2.5 text-left w-36" style={{ borderColor: "var(--border-line)", backgroundColor: "var(--bg-subtle)" }}>
                      Tiêu chí
                    </th>
                    {comparedItems.map((c) => (
                      <th key={c.id} className="border p-2.5 text-left" style={{ borderColor: "var(--border-line)", backgroundColor: "var(--bg-subtle)" }}>
                        <Link href={`/lab/${c.slug}`} className="hover:underline font-bold">
                          {c.meta.productName || c.title}
                        </Link>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border p-2.5 font-semibold" style={{ borderColor: "var(--border-line)" }}>
                      Điểm thực chiến
                    </td>
                    {comparedItems.map((c) => (
                      <td key={c.id} className="border p-2.5 font-mono font-bold" style={{ borderColor: "var(--border-line)" }}>
                        {c.meta.scoreOverall ? `${c.meta.scoreOverall.toFixed(1)} / 10` : "Chưa chấm"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="border p-2.5 font-semibold" style={{ borderColor: "var(--border-line)" }}>
                      Tầm giá
                    </td>
                    {comparedItems.map((c) => (
                      <td key={c.id} className="border p-2.5 font-mono" style={{ borderColor: "var(--border-line)" }}>
                        {c.meta.priceRange || "Đang cập nhật"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="border p-2.5 font-semibold" style={{ borderColor: "var(--border-line)" }}>
                      Ai nên mua
                    </td>
                    {comparedItems.map((c) => (
                      <td key={c.id} className="border p-2.5" style={{ borderColor: "var(--border-line)" }}>
                        {c.meta.goodFor || c.summary}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="border p-2.5 font-semibold" style={{ borderColor: "var(--border-line)" }}>
                      Ai nên bỏ qua
                    </td>
                    {comparedItems.map((c) => (
                      <td key={c.id} className="border p-2.5" style={{ borderColor: "var(--border-line)" }}>
                        {c.meta.skipIf || "Chưa ghi nhận hạn chế lớn"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="border p-2.5 font-semibold" style={{ borderColor: "var(--border-line)" }}>
                      Thông số chính
                    </td>
                    {comparedItems.map((c) => (
                      <td key={c.id} className="border p-2.5" style={{ borderColor: "var(--border-line)" }}>
                        <ul className="space-y-1 text-xs">
                          {(c.meta.specs || []).map((s) => (
                            <li key={s.label}>
                              <strong>{s.label}:</strong> {s.value}
                            </li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
