"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Cpu, FileText, Gamepad2, MonitorPlay, Search, Smartphone, Wrench, X } from "lucide-react";
import type { ArticleSection, SetupItemRecord } from "@/lib/types";

interface SearchArticleHit {
  id: number;
  slug: string;
  section: ArticleSection;
  category: string;
  title: string;
  summary: string;
}

const STATIC_TOOLS = [
  {
    href: "/tools/gamepad-tester",
    title: "Kiểm tra Tay cầm & Độ trễ (Gamepad Tester)",
    subtitle: "Đo polling rate Hz, sai số vòng tròn analog, phát hiện trôi cần & lỗi double-click",
    kind: "Công cụ",
    Icon: Gamepad2,
  },
  {
    href: "/tools/stream-calc",
    title: "Tính thông số Livestream OBS & BPP",
    subtitle: "Tính bitrate CBR, encoder AV1/NVENC/x264, độ nét BPP & dung lượng GB/giờ",
    kind: "Công cụ",
    Icon: MonitorPlay,
  },
  {
    href: "/tools/pc-builder",
    title: "Tự chọn & Gợi ý cấu hình PC",
    subtitle: "Tùy biến CPU/VGA/RAM/SSD, đo công suất nguồn, cân bằng nghẽn cổ chai & xuất báo giá",
    kind: "Công cụ",
    Icon: Cpu,
  },
  {
    href: "/tools/creator-kit",
    title: "Khung an toàn 9:16 & Thử nghiệm Thumbnail YouTube",
    subtitle: "Kiểm tra vùng che chữ Shorts/TikTok/Reels & xem trước tiêu đề YouTube",
    kind: "Công cụ",
    Icon: Smartphone,
  },
  {
    href: "/viet-bai",
    title: "Mở Trình soạn thảo bài viết kiểu Word Office",
    subtitle: "Đóng góp bài Tech Lab, AI Blueprint hoặc Tech Wiki trực tiếp",
    kind: "Soạn thảo",
    Icon: FileText,
  },
];

const SECTION_NAME: Record<ArticleSection, string> = {
  lab: "Tech Lab",
  ai: "AI & Tự động",
  wiki: "Tech Wiki",
};

export function CommandSearchModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [articles, setArticles] = useState<SearchArticleHit[]>([]);
  const [setupItems, setSetupItems] = useState<SetupItemRecord[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    let ignore = false;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`, {
          signal: controller.signal,
        });
        if (!res.ok || ignore) return;
        const data = (await res.json()) as {
          articles?: SearchArticleHit[];
          setup?: SetupItemRecord[];
        };
        if (!ignore) {
          setArticles(data.articles || []);
          setSetupItems(data.setup || []);
          setActiveIndex(0);
        }
      } catch {
        // Bỏ qua khi abort
      } finally {
        if (!ignore) setLoading(false);
      }
    }, 140);

    return () => {
      ignore = true;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [open, query]);

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return STATIC_TOOLS;
    return STATIC_TOOLS.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.subtitle.toLowerCase().includes(q) ||
        t.kind.toLowerCase().includes(q)
    );
  }, [query]);

  const combinedItems = useMemo(() => {
    const list: { href: string; title: string; subtitle: string; badge: string }[] = [];
    for (const t of filteredTools) {
      list.push({ href: t.href, title: t.title, subtitle: t.subtitle, badge: t.kind });
    }
    for (const a of articles) {
      list.push({
        href: `/${a.section}/${a.slug}`,
        title: a.title,
        subtitle: a.summary,
        badge: `${SECTION_NAME[a.section]} · ${a.category}`,
      });
    }
    for (const s of setupItems) {
      list.push({
        href: "/setup",
        title: s.name,
        subtitle: `${s.zone} — ${s.specs_summary}`,
        badge: "Góc làm việc",
      });
    }
    return list;
  }, [filteredTools, articles, setupItems]);

  const navigateTo = (href: string) => {
    onClose();
    setQuery("");
    router.push(href);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-4 pt-16 sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Tìm kiếm nhanh toàn trang"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-lg border shadow-xl"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-strong)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center gap-3 border-b px-4 py-3"
          style={{ borderColor: "var(--border-line)" }}
        >
          <Search className="h-4 w-4 shrink-0" style={{ color: "var(--text-soft)" }} aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                onClose();
              } else if (e.key === "ArrowDown") {
                e.preventDefault();
                setActiveIndex((i) => Math.min(combinedItems.length - 1, i + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActiveIndex((i) => Math.max(0, i - 1));
              } else if (e.key === "Enter" && combinedItems[activeIndex]) {
                e.preventDefault();
                navigateTo(combinedItems[activeIndex].href);
              }
            }}
            placeholder="Tìm công cụ, bài đánh giá tay cầm, OBS, FFmpeg, Tailscale..."
            className="flex-1 bg-transparent text-sm outline-none"
            style={{ color: "var(--text-main)" }}
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng tìm kiếm"
            className="rounded border p-1"
            style={{ borderColor: "var(--border-line)", color: "var(--text-muted)" }}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[62vh] overflow-y-auto divide-y" style={{ borderColor: "var(--border-line)" }}>
          {loading && combinedItems.length === 0 ? (
            <div className="p-6 text-center text-sm" style={{ color: "var(--text-muted)" }}>
              Đang tìm kiếm...
            </div>
          ) : combinedItems.length === 0 ? (
            <div className="p-8 text-center space-y-1">
              <div className="text-sm font-semibold">Không tìm thấy kết quả cho &ldquo;{query}&rdquo;</div>
              <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                Thử từ khóa ngắn hơn như: tay cầm, OBS, SSD, Elgato, Tailscale, CapCut.
              </div>
            </div>
          ) : (
            combinedItems.map((item, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={`${item.href}-${idx}`}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => navigateTo(item.href)}
                  className="w-full text-left px-4 py-3 flex items-start justify-between gap-3 transition-colors"
                  style={{
                    backgroundColor: selected ? "var(--brand-tint)" : "transparent",
                  }}
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-sm font-semibold truncate" style={{ color: "var(--text-main)" }}>
                      {item.title}
                    </div>
                    <div className="text-xs line-clamp-1" style={{ color: "var(--text-muted)" }}>
                      {item.subtitle}
                    </div>
                  </div>
                  <span
                    className="shrink-0 rounded border px-2 py-0.5 text-[11px] font-mono whitespace-nowrap"
                    style={{
                      backgroundColor: "var(--bg-subtle)",
                      borderColor: "var(--border-line)",
                      color: "var(--brand-primary)",
                    }}
                  >
                    {item.badge}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div
          className="flex items-center justify-between border-t px-4 py-2 text-[11px] font-mono"
          style={{
            backgroundColor: "var(--bg-subtle)",
            borderColor: "var(--border-line)",
            color: "var(--text-soft)",
          }}
        >
          <span className="inline-flex items-center gap-1">
            <Wrench className="h-3 w-3" aria-hidden="true" />
            <span>Dùng phím ↑ ↓ và Enter để mở nhanh</span>
          </span>
          <span>ESC để đóng</span>
        </div>
      </div>
    </div>
  );
}
