import type { Metadata } from "next";
import Link from "next/link";
import { PenSquare } from "lucide-react";
import { listArticles } from "@/lib/db";
import { SectionListClient } from "@/components/SectionListClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tech Wiki — Kho giải đáp lỗi Gaming, OBS & Phòng thu",
  description:
    "Hướng dẫn sửa lỗi tay cầm, xử lý tiếng vang phòng ngủ, tối ưu bitrate OBS và bảo mật VPS đọc xong sửa được trong vài phút.",
};

export default function WikiIndexPage() {
  const articles = listArticles({ section: "wiki", status: "published" });

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b pb-5" style={{ borderColor: "var(--border-line)" }}>
        <div className="space-y-1.5 max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Tech Wiki — Kho giải đáp lỗi kỹ thuật
          </h1>
          <p className="text-sm sm:text-base" style={{ color: "var(--text-muted)" }}>
            Tổng hợp các lỗi thường gặp trên Discord và bình luận YouTube: triệu chứng rõ ràng,
            nguyên nhân và các bước xử lý ngắn gọn trong 2–5 phút.
          </p>
        </div>

        <Link
          href="/viet-bai"
          className="inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-sm font-semibold shrink-0"
          style={{ borderColor: "var(--border-strong)" }}
        >
          <PenSquare className="h-4 w-4" aria-hidden="true" />
          <span>Đóng góp hướng dẫn</span>
        </Link>
      </div>

      <SectionListClient
        articles={articles}
        basePath="/wiki"
        searchPlaceholder="Tìm stick drift, tiếng vang, OBS, Tailscale..."
      />
    </div>
  );
}
