import type { Metadata } from "next";
import { PcBuilderClient } from "@/components/PcBuilderClient";

export const metadata: Metadata = {
  title: "Gợi ý cấu hình PC & Gear không nghẽn cổ chai",
  description:
    "Chọn ngân sách và nhu cầu sử dụng (Đá FC Online + Stream, Dual PC, Dựng CapCut, Game AAA) để nhận cấu hình linh kiện tối ưu.",
};

export default function PcBuilderPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 space-y-6">
      <header className="border-b pb-4 space-y-1.5" style={{ borderColor: "var(--border-line)" }}>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Gợi ý cấu hình PC &amp; Gear theo nhu cầu thực tế
        </h1>
        <p className="text-sm sm:text-base" style={{ color: "var(--text-muted)" }}>
          Linh kiện được cân đối sẵn theo ngân sách để tối ưu khả năng mã hóa stream, cache SSD dựng
          phim và tránh nghẽn cổ chai.
        </p>
      </header>

      <PcBuilderClient />
    </div>
  );
}
