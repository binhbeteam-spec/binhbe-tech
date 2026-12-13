import Link from "next/link";
import { Cpu, Gamepad2, MonitorPlay, PenSquare, Smartphone } from "lucide-react";
import { getSiteStats, listArticles } from "@/lib/db";

export const dynamic = "force-dynamic";

const TOOL_ITEMS = [
  {
    href: "/tools/gamepad-tester",
    title: "Kiểm tra Tay cầm & Độ trễ",
    desc: "Đo polling rate (Hz), sai số vòng xoay analog (circularity), phát hiện trôi cần và test rung trực tiếp.",
    tag: "Web Gamepad API",
    Icon: Gamepad2,
  },
  {
    href: "/tools/stream-calc",
    title: "Tính thông số Livestream OBS",
    desc: "Nhập tốc độ Upload và GPU để nhận ngay mức Bitrate, Encoder (AV1/NVENC/x264) và Keyframe chuẩn.",
    tag: "YouTube · TikTok · Facebook",
    Icon: MonitorPlay,
  },
  {
    href: "/tools/pc-builder",
    title: "Gợi ý cấu hình PC & Gear",
    desc: "Chọn ngân sách và nhu cầu (Đá FCO + Stream, Dual PC, Dựng CapCut) để xem cấu hình cân bằng.",
    tag: "Dự toán cấu hình",
    Icon: Cpu,
  },
  {
    href: "/tools/creator-kit",
    title: "Khung an toàn 9:16 & Tiêu đề",
    desc: "Kiểm tra vùng che chữ trên Shorts/TikTok và đo độ dài hiển thị tiêu đề chuẩn YouTube.",
    tag: "Tiện ích Creator",
    Icon: Smartphone,
  },
];

export default function HomePage() {
  const stats = getSiteStats();
  const labArticles = listArticles({ section: "lab", limit: 4 });
  const aiArticles = listArticles({ section: "ai", limit: 3 });
  const wikiArticles = listArticles({ section: "wiki", limit: 4 });

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-12">
      {/* Khối mở đầu thực dụng: Giới thiệu rõ vai trò + 4 công cụ dùng ngay */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div
          className="lg:col-span-5 rounded-lg border p-6 space-y-5"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-line)",
          }}
        >
          <div className="space-y-3">
            <h1
              className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight"
              style={{ color: "var(--text-main)" }}
            >
              Công cụ dùng ngay, đánh giá gear từ trải nghiệm thật và quy trình AI áp dụng liền.
            </h1>
            <p className="text-sm sm:text-base leading-relaxed" style={{ color: "var(--text-muted)" }}>
              Kho tiện ích miễn phí chạy thẳng trên trình duyệt cho game thủ và người làm nội dung,
              kèm cơ sở dữ liệu kiểm chứng thiết bị dài hạn từ phòng stream cá nhân và HND Gaming Center.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/tools/gamepad-tester"
              className="rounded-md px-4 py-2.5 text-sm font-semibold text-white transition-colors"
              style={{ backgroundColor: "var(--brand-primary)" }}
            >
              Mở tool test tay cầm
            </Link>
            <Link
              href="/lab"
              className="rounded-md border px-4 py-2.5 text-sm font-semibold transition-colors"
              style={{
                borderColor: "var(--border-strong)",
                color: "var(--text-main)",
              }}
            >
              Xem dữ liệu Tech Lab
            </Link>
          </div>

          <div
            className="pt-4 border-t grid grid-cols-3 gap-3 text-center"
            style={{ borderColor: "var(--border-line)" }}
          >
            <div>
              <div className="font-mono text-lg font-bold tabular-nums">{stats.labCount}</div>
              <div className="text-xs" style={{ color: "var(--text-soft)" }}>
                Bài Tech Lab
              </div>
            </div>
            <div>
              <div className="font-mono text-lg font-bold tabular-nums">{stats.aiCount}</div>
              <div className="text-xs" style={{ color: "var(--text-soft)" }}>
                Quy trình AI
              </div>
            </div>
            <div>
              <div className="font-mono text-lg font-bold tabular-nums">{stats.wikiCount}</div>
              <div className="text-xs" style={{ color: "var(--text-soft)" }}>
                Hướng dẫn Wiki
              </div>
            </div>
          </div>
        </div>

        {/* Bàn công cụ dùng ngay */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {TOOL_ITEMS.map(({ href, title, desc, tag, Icon }) => (
            <Link
              key={href}
              href={href}
              className="group rounded-lg border p-4 flex flex-col justify-between gap-3 transition-colors"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-line)",
              }}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="inline-flex h-8 w-8 items-center justify-center rounded border"
                    style={{
                      backgroundColor: "var(--bg-subtle)",
                      borderColor: "var(--border-line)",
                      color: "var(--brand-primary)",
                    }}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-[11px]" style={{ color: "var(--text-soft)" }}>
                    {tag}
                  </span>
                </div>
                <h2 className="font-bold text-base group-hover:underline">{title}</h2>
                <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  {desc}
                </p>
              </div>
              <div className="text-xs font-semibold" style={{ color: "var(--brand-primary)" }}>
                Chạy trực tiếp trên trình duyệt
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Khối Tech Lab: Đánh giá thiết bị có số liệu */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b pb-2.5" style={{ borderColor: "var(--border-line)" }}>
          <div>
            <h2 className="text-xl font-bold tracking-tight">Tech Lab — Đánh giá &amp; Kiểm chứng dài hạn</h2>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              Tổng hợp số liệu đo thực tế và nhật ký độ bền sau nhiều tháng sử dụng.
            </p>
          </div>
          <Link href="/lab" className="text-sm font-semibold hover:underline" style={{ color: "var(--brand-primary)" }}>
            Xem tất cả bài Lab
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {labArticles.map((art) => (
            <article
              key={art.id}
              className="rounded-lg border p-5 flex flex-col justify-between gap-3"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-line)",
              }}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span
                    className="rounded border px-2 py-0.5 font-semibold"
                    style={{ backgroundColor: "var(--bg-subtle)", borderColor: "var(--border-line)" }}
                  >
                    {art.category}
                  </span>
                  {typeof art.meta.scoreOverall === "number" && (
                    <span className="font-mono font-bold tabular-nums" style={{ color: "var(--brand-primary)" }}>
                      {art.meta.scoreOverall.toFixed(1)} / 10
                    </span>
                  )}
                </div>
                <Link href={`/lab/${art.slug}`} className="font-bold text-base leading-snug hover:underline block">
                  {art.title}
                </Link>
                <p className="text-sm line-clamp-2" style={{ color: "var(--text-muted)" }}>
                  {art.summary}
                </p>
              </div>
              <div className="flex items-center justify-between text-xs pt-2 border-t" style={{ borderColor: "var(--border-line)", color: "var(--text-soft)" }}>
                <span>{art.meta.priceRange || "Đang cập nhật giá"}</span>
                <span>Tác giả: {art.author_name}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Khối 2 cột: AI Blueprint & Tech Wiki */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div
          className="rounded-lg border p-5 space-y-4"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-line)",
          }}
        >
          <div className="flex items-baseline justify-between border-b pb-2.5" style={{ borderColor: "var(--border-line)" }}>
            <h2 className="text-lg font-bold">AI &amp; Tự động hóa thực chiến</h2>
            <Link href="/ai" className="text-xs font-semibold hover:underline" style={{ color: "var(--brand-primary)" }}>
              Tất cả quy trình
            </Link>
          </div>
          <div className="divide-y" style={{ borderColor: "var(--border-line)" }}>
            {aiArticles.map((art) => (
              <div key={art.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                <div className="flex items-center gap-2 text-xs font-mono" style={{ color: "var(--text-soft)" }}>
                  <span>{art.category}</span>
                  {art.meta.downloadFilename && <span>· Tải về: {art.meta.downloadFilename}</span>}
                </div>
                <Link href={`/ai/${art.slug}`} className="font-semibold text-sm hover:underline block">
                  {art.title}
                </Link>
                <p className="text-xs line-clamp-2" style={{ color: "var(--text-muted)" }}>
                  {art.summary}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div
          className="rounded-lg border p-5 space-y-4"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-line)",
          }}
        >
          <div className="flex items-baseline justify-between border-b pb-2.5" style={{ borderColor: "var(--border-line)" }}>
            <h2 className="text-lg font-bold">Tech Wiki — Sửa lỗi nhanh</h2>
            <Link href="/wiki" className="text-xs font-semibold hover:underline" style={{ color: "var(--brand-primary)" }}>
              Kho hướng dẫn
            </Link>
          </div>
          <div className="divide-y" style={{ borderColor: "var(--border-line)" }}>
            {wikiArticles.map((art) => (
              <div key={art.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                <div className="flex items-center gap-2 text-xs font-mono" style={{ color: "var(--text-soft)" }}>
                  <span>{art.category}</span>
                  {art.meta.fixMinutes && <span>· Xử lý ~{art.meta.fixMinutes}</span>}
                </div>
                <Link href={`/wiki/${art.slug}`} className="font-semibold text-sm hover:underline block">
                  {art.title}
                </Link>
                <p className="text-xs line-clamp-2" style={{ color: "var(--text-muted)" }}>
                  {art.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Khối mời cộng đồng đóng góp bài viết bằng trình soạn thảo kiểu Word */}
      <section
        className="rounded-lg border p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-strong)",
        }}
      >
        <div className="space-y-1.5 max-w-2xl">
          <h2 className="text-lg font-bold">Chia sẻ kinh nghiệm sử dụng gear hoặc mẹo xử lý lỗi của bạn</h2>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            Bất kỳ thành viên nào cũng có thể soạn bài trực tiếp bằng trình soạn thảo giống Word Office
            (chèn bảng, tải ảnh, nhúng video) để đóng góp vào Tech Lab, AI hoặc Tech Wiki.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Link
            href="/viet-bai"
            className="inline-flex items-center gap-2 rounded-md px-4 py-2.5 text-sm font-semibold text-white"
            style={{ backgroundColor: "var(--brand-primary)" }}
          >
            <PenSquare className="h-4 w-4" aria-hidden="true" />
            <span>Mở trình soạn thảo viết bài</span>
          </Link>
          <Link
            href="/setup"
            className="rounded-md border px-4 py-2.5 text-sm font-semibold"
            style={{ borderColor: "var(--border-strong)" }}
          >
            Xem góc làm việc Bình Be
          </Link>
        </div>
      </section>
    </div>
  );
}
