import type { Metadata } from "next";
import { GamepadTesterClient } from "@/components/GamepadTesterClient";

export const metadata: Metadata = {
  title: "Kiểm tra Tay cầm (Gamepad Tester) & Đo trôi cần",
  description:
    "Công cụ kiểm tra tay cầm trực tuyến: đo tốc độ quét (Hz), sai số vòng tròn analog (circularity), trôi cần stick drift, nút bấm và rung ngay trên trình duyệt.",
};

export default function GamepadTesterPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-6">
      <header className="border-b pb-4 space-y-1.5" style={{ borderColor: "var(--border-line)" }}>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Kiểm tra Tay cầm, Độ tròn Analog &amp; Trôi cần
        </h1>
        <p className="text-sm sm:text-base" style={{ color: "var(--text-muted)" }}>
          Cắm dây USB-C hoặc đầu thu 2.4GHz vào máy tính, bấm bất kỳ nút nào trên tay cầm để bắt đầu
          đo trực tiếp trên trình duyệt.
        </p>
      </header>

      <GamepadTesterClient />
    </div>
  );
}
