import type { Metadata } from "next";
import Link from "next/link";
import { PenSquare } from "lucide-react";
import { listArticles } from "@/lib/db";
import { SectionListClient } from "@/components/SectionListClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "AI & Tự động hóa thực chiến cho Creator",
  description:
    "Các bản thiết kế từng bước về VPS, Docker, tự động cắt Shorts bằng yt-dlp + FFmpeg, kịch bản Markdown và bot trợ lý 24/7.",
};

export default function AiIndexPage() {
  const articles = listArticles({ section: "ai", status: "published" });

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b pb-5" style={{ borderColor: "var(--border-line)" }}>
        <div className="space-y-1.5 max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            AI &amp; Automation Lab — Quy trình áp dụng ngay
          </h1>
          <p className="text-sm sm:text-base" style={{ color: "var(--text-muted)" }}>
            Không lý thuyết hàn lâm. Mỗi bài viết là một bản thiết kế hoàn chỉnh có sẵn lệnh, cấu hình
            và tệp mẫu để creator, streamer hay chủ shop copy chạy được liền.
          </p>
        </div>

        <Link
          href="/viet-bai"
          className="inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-sm font-semibold shrink-0"
          style={{ borderColor: "var(--border-strong)" }}
        >
          <PenSquare className="h-4 w-4" aria-hidden="true" />
          <span>Chia sẻ quy trình mới</span>
        </Link>
      </div>

      <SectionListClient
        articles={articles}
        basePath="/ai"
        searchPlaceholder="Tìm ffmpeg, Docker, CapCut, Telegram..."
      />
    </div>
  );
}
