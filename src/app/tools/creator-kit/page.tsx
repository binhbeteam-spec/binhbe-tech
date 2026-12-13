import type { Metadata } from "next";
import { CreatorKitClient } from "@/components/CreatorKitClient";

export const metadata: Metadata = {
  title: "Kiểm tra vùng an toàn 9:16 & Tiêu đề YouTube",
  description:
    "Ướm thử khung an toàn cho video dọc YouTube Shorts, TikTok, Reels và đo độ dài hiển thị tiêu đề trên điện thoại.",
};

export default function CreatorKitPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-6">
      <header className="border-b pb-4 space-y-1.5" style={{ borderColor: "var(--border-line)" }}>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Bộ tiện ích Creator: Khung an toàn 9:16 &amp; Tiêu đề YouTube
        </h1>
        <p className="text-sm sm:text-base" style={{ color: "var(--text-muted)" }}>
          Kiểm tra nhanh trước khi xuất bản để chữ phụ đề không bị che bởi nút giao diện và tiêu đề
          không bị cắt mất ý chính.
        </p>
      </header>

      <CreatorKitClient />
    </div>
  );
}
