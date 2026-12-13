import type { Metadata } from "next";
import { StreamCalcClient } from "@/components/StreamCalcClient";

export const metadata: Metadata = {
  title: "Tính thông số Livestream OBS & Bitrate chuẩn",
  description:
    "Tính toán nhanh bitrate, encoder NVENC AV1 / H.264 / Intel Arc AV1 và keyframe interval cho YouTube Live, TikTok Live, Facebook theo tốc độ mạng Upload.",
};

export default function StreamCalcPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-6">
      <header className="border-b pb-4 space-y-1.5" style={{ borderColor: "var(--border-line)" }}>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Tính thông số Livestream OBS theo đường truyền &amp; GPU
        </h1>
        <p className="text-sm sm:text-base" style={{ color: "var(--text-muted)" }}>
          Tránh vỡ hình khi đá bóng hoặc rớt khung hình do đặt bitrate quá cao so với tốc độ mạng
          Upload thực tế.
        </p>
      </header>

      <StreamCalcClient />
    </div>
  );
}
