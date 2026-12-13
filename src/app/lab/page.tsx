import type { Metadata } from "next";
import Link from "next/link";
import { PenSquare } from "lucide-react";
import { listArticles } from "@/lib/db";
import { LabExplorerClient } from "@/components/LabExplorerClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tech Lab — Đánh giá Gear & Phần cứng kiểm chứng thực tế",
  description:
    "Cơ sở dữ liệu đánh giá tay cầm, capture card, thiết bị thu âm và linh kiện PC có số liệu đo đạc và nhật ký sử dụng dài hạn.",
};

export default function LabIndexPage() {
  const articles = listArticles({ section: "lab", status: "published" });

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b pb-5" style={{ borderColor: "var(--border-line)" }}>
        <div className="space-y-1.5 max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Tech Lab — Đánh giá &amp; So sánh thiết bị
          </h1>
          <p className="text-sm sm:text-base" style={{ color: "var(--text-muted)" }}>
            Mỗi sản phẩm đều công khai ai nên mua, ai nên bỏ qua, thông số đo thực tế và nhật ký độ bền
            theo thời gian từ phòng stream và HND Gaming Center.
          </p>
        </div>

        <Link
          href="/viet-bai"
          className="inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-sm font-semibold shrink-0"
          style={{ borderColor: "var(--border-strong)" }}
        >
          <PenSquare className="h-4 w-4" aria-hidden="true" />
          <span>Gửi bài đánh giá</span>
        </Link>
      </div>

      <LabExplorerClient articles={articles} />
    </div>
  );
}
