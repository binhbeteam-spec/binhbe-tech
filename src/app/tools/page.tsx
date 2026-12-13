import type { Metadata } from "next";
import Link from "next/link";
import { Cpu, Gamepad2, MonitorPlay, Smartphone } from "lucide-react";

export const metadata: Metadata = {
  title: "Bộ Web Micro-Tools miễn phí cho Game thủ & Creator",
  description:
    "Các công cụ chạy trực tiếp trên trình duyệt: kiểm tra tay cầm, tính thông số OBS, gợi ý cấu hình PC và kiểm tra khung an toàn 9:16.",
};

const TOOLS = [
  {
    href: "/tools/gamepad-tester",
    name: "Kiểm tra Tay cầm & Độ trễ",
    audience: "Game thủ",
    desc: "Kiểm tra trôi cần (Stick Drift), sai số vòng tròn analog, tốc độ quét (Hz), nút bấm, cò analog và độ rung trực tiếp qua Web Gamepad API.",
    Icon: Gamepad2,
  },
  {
    href: "/tools/stream-calc",
    name: "Tính thông số Livestream OBS",
    audience: "Streamer",
    desc: "Đề xuất bitrate CBR, bộ mã hóa (NVENC AV1 / H.264 / Arc AV1 / x264) và keyframe chuẩn theo tốc độ mạng Upload nhà bạn.",
    Icon: MonitorPlay,
  },
  {
    href: "/tools/pc-builder",
    name: "Gợi ý cấu hình PC & Gear",
    audience: "Game thủ · Creator",
    desc: "Chọn ngân sách và kịch bản dùng thực tế (FCO + Stream, Dual PC, Dựng Shorts) để nhận 2–3 cấu hình không nghẽn cổ chai.",
    Icon: Cpu,
  },
  {
    href: "/tools/creator-kit",
    name: "Khung an toàn 9:16 & Tiêu đề YouTube",
    audience: "Creator",
    desc: "Ướm thử khung chữ YouTube Shorts / TikTok / Reels để không bị che nút và kiểm tra độ dài hiển thị tiêu đề trên điện thoại.",
    Icon: Smartphone,
  },
];

export default function ToolsIndexPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-6">
      <header className="border-b pb-5 space-y-2" style={{ borderColor: "var(--border-line)" }}>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Kho Web Micro-Tools chạy ngay trên trình duyệt
        </h1>
        <p className="text-sm sm:text-base max-w-2xl" style={{ color: "var(--text-muted)" }}>
          Không cần cài phần mềm, không cần đăng nhập. Mọi phép tính và đọc tín hiệu phần cứng đều
          chạy trực tiếp trên máy của bạn.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {TOOLS.map(({ href, name, audience, desc, Icon }) => (
          <Link
            key={href}
            href={href}
            className="group rounded-lg border p-5 flex flex-col justify-between gap-4 transition-colors"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-line)",
            }}
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span
                  className="inline-flex h-9 w-9 items-center justify-center rounded border"
                  style={{
                    backgroundColor: "var(--bg-subtle)",
                    borderColor: "var(--border-line)",
                    color: "var(--brand-primary)",
                  }}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="font-mono text-xs" style={{ color: "var(--text-soft)" }}>
                  {audience}
                </span>
              </div>
              <h2 className="text-lg font-bold group-hover:underline">{name}</h2>
              <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                {desc}
              </p>
            </div>

            <div className="text-xs font-semibold" style={{ color: "var(--brand-primary)" }}>
              Mở công cụ
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
