import Link from "next/link";
import {
  Award,
  CheckCircle2,
  Cpu,
  ExternalLink,
  FileCode2,
  Gamepad2,
  MonitorPlay,
  PenSquare,
  Smartphone,
  Wrench,
} from "lucide-react";
import { getSiteStats, listArticles, listTopContributors } from "@/lib/db";

export const dynamic = "force-dynamic";

const TOOL_ITEMS = [
  {
    href: "/tools/gamepad-tester",
    title: "Kiểm tra Tay cầm Pro",
    desc: "Sơ đồ tay cầm trực quan, đo polling rate Hz dạng biểu đồ sóng, sai số vòng tròn analog & kiểm tra lỗi double-click nút.",
    spec: "Web Gamepad API · Xuất PNG",
    Icon: Gamepad2,
  },
  {
    href: "/tools/stream-calc",
    title: "Tính Bitrate OBS & BPP",
    desc: "Tính chuẩn bitrate CBR, encoder AV1/NVENC/x264, chỉ số độ nét BPP và dung lượng GB/giờ theo tốc độ Upload.",
    spec: "YouTube · TikTok · Facebook",
    Icon: MonitorPlay,
  },
  {
    href: "/tools/pc-builder",
    title: "Tùy biến & Dự toán PC",
    desc: "Chọn cấu hình mẫu hoặc tự đổi từng linh kiện CPU/VGA/RAM/SSD, đo công suất nguồn và xuất bảng báo giá nhanh.",
    spec: "Kiểm tra nghẽn cổ chai",
    Icon: Cpu,
  },
  {
    href: "/tools/creator-kit",
    title: "Khung 9:16 & Thử Thumbnail",
    desc: "Kéo thả ảnh hoặc video kiểm tra vùng an toàn Shorts/TikTok và xem trước Thumbnail + Tiêu đề ngay trên giao diện YouTube.",
    spec: "Shorts · TikTok · Reels",
    Icon: Smartphone,
  },
];

export default function HomePage() {
  const stats = getSiteStats();
  const labArticles = listArticles({ section: "lab", limit: 7 });
  const aiArticles = listArticles({ section: "ai", limit: 6 });
  const wikiArticles = listArticles({ section: "wiki", limit: 6 });
  const contributors = listTopContributors(5);

  const leadLab = labArticles[0];
  const scoredLab = labArticles.filter((a) => typeof a.meta.scoreOverall === "number");

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-12">
      {/* 1. Masthead & Bàn công cụ dùng ngay */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div
          className="lg:col-span-5 rounded-lg border p-6 flex flex-col justify-between gap-6"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-line)",
          }}
        >
          <div className="space-y-3.5">
            <div className="inline-flex items-center gap-2 text-xs font-mono" style={{ color: "var(--brand-primary)" }}>
              <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Phòng Lab Phần cứng · Công cụ trình duyệt · Kho AI &amp; Wiki</span>
            </div>
            <h1
              className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight"
              style={{ color: "var(--text-main)" }}
            >
              Công cụ dùng ngay, đánh giá gear có số liệu thật và quy trình AI chạy được liền.
            </h1>
            <p className="text-sm sm:text-base leading-relaxed" style={{ color: "var(--text-muted)" }}>
              Kiểm tra tay cầm, tính thông số OBS, dự toán cấu hình PC và tra cứu dữ liệu kiểm chứng
              độ bền thiết bị dài hạn từ phòng stream thực tế và HND Gaming Center.
            </p>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <Link
                href="/tools/gamepad-tester"
                className="rounded-md px-4 py-2.5 text-sm font-semibold text-white transition-colors"
                style={{ backgroundColor: "var(--brand-primary)" }}
              >
                Mở tool test tay cầm
              </Link>
              <Link
                href="/viet-bai"
                className="inline-flex items-center gap-1.5 rounded-md border px-4 py-2.5 text-sm font-semibold transition-colors"
                style={{
                  borderColor: "var(--border-strong)",
                  color: "var(--text-main)",
                }}
              >
                <PenSquare className="h-4 w-4" aria-hidden="true" />
                <span>Viết bài kiểu Word</span>
              </Link>
            </div>
          </div>

          <div
            className="pt-4 border-t grid grid-cols-4 gap-2 text-center"
            style={{ borderColor: "var(--border-line)" }}
          >
            <div>
              <div className="font-mono text-lg font-bold tabular-nums">{stats.labCount}</div>
              <div className="text-[11px]" style={{ color: "var(--text-soft)" }}>
                Tech Lab
              </div>
            </div>
            <div>
              <div className="font-mono text-lg font-bold tabular-nums">{stats.aiCount}</div>
              <div className="text-[11px]" style={{ color: "var(--text-soft)" }}>
                AI Blueprint
              </div>
            </div>
            <div>
              <div className="font-mono text-lg font-bold tabular-nums">{stats.wikiCount}</div>
              <div className="text-[11px]" style={{ color: "var(--text-soft)" }}>
                Tech Wiki
              </div>
            </div>
            <div>
              <div className="font-mono text-lg font-bold tabular-nums">
                {stats.totalViews.toLocaleString("vi-VN")}
              </div>
              <div className="text-[11px]" style={{ color: "var(--text-soft)" }}>
                Lượt đọc
              </div>
            </div>
          </div>
        </div>

        {/* 4 Web Micro-Tools Pro */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {TOOL_ITEMS.map(({ href, title, desc, spec, Icon }) => (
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
                    {spec}
                  </span>
                </div>
                <h2 className="font-bold text-base group-hover:underline">{title}</h2>
                <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  {desc}
                </p>
              </div>
              <div className="text-xs font-semibold" style={{ color: "var(--brand-primary)" }}>
                Mở công cụ trực tuyến
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 2. Bảng xếp hạng & Đối chiếu dữ liệu Tech Lab (kiểu RTINGS / AnandTech) */}
      <section className="space-y-4">
        <div
          className="flex flex-wrap items-baseline justify-between gap-2 border-b pb-2.5"
          style={{ borderColor: "var(--border-line)" }}
        >
          <div>
            <h2 className="text-xl font-bold tracking-tight">
              Bảng dữ liệu kiểm chứng Tech Lab
            </h2>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              Điểm số thực chiến và ghi chú kiểm chứng độ bền — bấm vào từng dòng để xem chi tiết hoặc so sánh.
            </p>
          </div>
          <Link
            href="/lab"
            className="text-sm font-semibold hover:underline"
            style={{ color: "var(--brand-primary)" }}
          >
            Mở bộ lọc &amp; So sánh 2 sản phẩm
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Bài tiêu điểm Tech Lab */}
          {leadLab && (
            <article
              className="lg:col-span-5 rounded-lg border p-5 space-y-4"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-strong)",
              }}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span
                  className="rounded border px-2 py-0.5 font-semibold"
                  style={{
                    backgroundColor: "var(--brand-tint)",
                    borderColor: "var(--brand-primary)",
                    color: "var(--brand-primary)",
                  }}
                >
                  Tiêu điểm · {leadLab.category}
                </span>
                {typeof leadLab.meta.scoreOverall === "number" && (
                  <span className="font-mono text-base font-bold tabular-nums" style={{ color: "var(--brand-primary)" }}>
                    {leadLab.meta.scoreOverall.toFixed(1)} / 10
                  </span>
                )}
              </div>

              <div className="space-y-2">
                <Link
                  href={`/lab/${leadLab.slug}`}
                  className="text-lg font-bold leading-snug hover:underline block"
                >
                  {leadLab.title}
                </Link>
                <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  {leadLab.summary}
                </p>
              </div>

              {leadLab.meta.scores && leadLab.meta.scores.length > 0 && (
                <div className="space-y-2 pt-1">
                  {leadLab.meta.scores.slice(0, 4).map((sc) => (
                    <div key={sc.label} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span style={{ color: "var(--text-muted)" }}>{sc.label}</span>
                        <span className="font-mono font-bold tabular-nums">{sc.score.toFixed(1)}</span>
                      </div>
                      <div
                        className="h-1.5 w-full rounded overflow-hidden"
                        style={{ backgroundColor: "var(--bg-subtle)" }}
                      >
                        <div
                          className="h-full rounded"
                          style={{
                            width: `${Math.min(100, sc.score * 10)}%`,
                            backgroundColor: "var(--brand-primary)",
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-3 border-t flex flex-wrap items-center justify-between gap-2 text-xs" style={{ borderColor: "var(--border-line)" }}>
                <span className="font-mono" style={{ color: "var(--text-soft)" }}>
                  {leadLab.meta.priceRange || "Đang cập nhật"}
                </span>
                <Link
                  href={`/lab/${leadLab.slug}`}
                  className="font-semibold hover:underline"
                  style={{ color: "var(--brand-primary)" }}
                >
                  Đọc bài kiểm chứng
                </Link>
              </div>
            </article>
          )}

          {/* Bảng điểm dạng Leaderboard */}
          <div
            className="lg:col-span-7 rounded-lg border overflow-hidden"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-line)",
            }}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr
                    className="border-b text-left text-xs"
                    style={{
                      backgroundColor: "var(--bg-subtle)",
                      borderColor: "var(--border-line)",
                      color: "var(--text-muted)",
                    }}
                  >
                    <th className="px-4 py-2.5 font-semibold">Sản phẩm / Chủ đề</th>
                    <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Nhóm</th>
                    <th className="px-3 py-2.5 font-semibold whitespace-nowrap hidden sm:table-cell">Tầm giá</th>
                    <th className="px-4 py-2.5 font-semibold text-right whitespace-nowrap">Điểm Lab</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: "var(--border-line)" }}>
                  {scoredLab.map((item) => (
                    <tr key={item.id} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.02]">
                      <td className="px-4 py-3">
                        <Link
                          href={`/lab/${item.slug}`}
                          className="font-semibold hover:underline block leading-snug"
                        >
                          {item.meta.productName || item.title}
                        </Link>
                        {item.meta.durabilityLogs && item.meta.durabilityLogs.length > 0 && (
                          <span
                            className="inline-flex items-center gap-1 text-[11px] mt-0.5"
                            style={{ color: "var(--status-ok)" }}
                          >
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            <span>Có nhật ký kiểm chứng dài hạn</span>
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3 text-xs whitespace-nowrap" style={{ color: "var(--text-muted)" }}>
                        {item.category}
                      </td>
                      <td className="px-3 py-3 text-xs font-mono whitespace-nowrap hidden sm:table-cell" style={{ color: "var(--text-soft)" }}>
                        {item.meta.priceRange || "—"}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <span
                          className="inline-block rounded border px-2 py-0.5 font-mono text-xs font-bold tabular-nums"
                          style={{
                            borderColor: "var(--border-strong)",
                            color: "var(--brand-primary)",
                            backgroundColor: "var(--brand-tint)",
                          }}
                        >
                          {item.meta.scoreOverall?.toFixed(1)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* 3. AI Blueprint & Tech Wiki */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div
          className="rounded-lg border p-5 space-y-4"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-line)",
          }}
        >
          <div
            className="flex items-baseline justify-between border-b pb-2.5"
            style={{ borderColor: "var(--border-line)" }}
          >
            <div>
              <h2 className="text-lg font-bold">AI &amp; Tự động hóa thực chiến</h2>
              <p className="text-xs" style={{ color: "var(--text-soft)" }}>
                Mỗi quy trình đều đính kèm script hoặc tệp mẫu tải về chạy ngay
              </p>
            </div>
            <Link
              href="/ai"
              className="text-xs font-semibold hover:underline shrink-0"
              style={{ color: "var(--brand-primary)" }}
            >
              Xem tất cả ({stats.aiCount})
            </Link>
          </div>
          <div className="divide-y" style={{ borderColor: "var(--border-line)" }}>
            {aiArticles.map((art) => (
              <div key={art.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono" style={{ color: "var(--text-soft)" }}>
                  <span>{art.category}</span>
                  {art.meta.difficulty && <span>· {art.meta.difficulty}</span>}
                  {art.meta.downloadFilename && (
                    <span
                      className="inline-flex items-center gap-1"
                      style={{ color: "var(--brand-primary)" }}
                    >
                      <FileCode2 className="h-3 w-3" aria-hidden="true" />
                      <span>{art.meta.downloadFilename}</span>
                    </span>
                  )}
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
          <div
            className="flex items-baseline justify-between border-b pb-2.5"
            style={{ borderColor: "var(--border-line)" }}
          >
            <div>
              <h2 className="text-lg font-bold">Tech Wiki — Giải đáp lỗi nhanh</h2>
              <p className="text-xs" style={{ color: "var(--text-soft)" }}>
                Hướng dẫn 2–5 phút đọc xong sửa được liền cho Gaming, OBS &amp; Audio
              </p>
            </div>
            <Link
              href="/wiki"
              className="text-xs font-semibold hover:underline shrink-0"
              style={{ color: "var(--brand-primary)" }}
            >
              Xem tất cả ({stats.wikiCount})
            </Link>
          </div>
          <div className="divide-y" style={{ borderColor: "var(--border-line)" }}>
            {wikiArticles.map((art) => (
              <div key={art.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono" style={{ color: "var(--text-soft)" }}>
                  <span>{art.category}</span>
                  {art.meta.fixMinutes && (
                    <span style={{ color: "var(--status-ok)" }}>· Xử lý ~{art.meta.fixMinutes}</span>
                  )}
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

      {/* 4. Cộng đồng đóng góp & Hệ sinh thái Bình Be */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div
          className="lg:col-span-7 rounded-lg border p-6 flex flex-col justify-between gap-4"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-strong)",
          }}
        >
          <div className="space-y-2">
            <h2 className="text-lg font-bold">
              Cộng đồng cùng xây dựng kho kiến thức kỹ thuật tiếng Việt
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
              Mọi thành viên đều có thể mở trình soạn thảo kiểu Microsoft Word ngay trên web (có sẵn
              mẫu đánh giá Tech Lab, mẫu sửa lỗi Wiki, chèn bảng thông số, tải ảnh trực tiếp và xem
              trước bài viết) để đóng góp kinh nghiệm thực tế của mình.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/viet-bai"
              className="inline-flex items-center gap-2 rounded-md px-4 py-2.5 text-sm font-semibold text-white"
              style={{ backgroundColor: "var(--brand-primary)" }}
            >
              <PenSquare className="h-4 w-4" aria-hidden="true" />
              <span>Mở trình soạn thảo Word Pro</span>
            </Link>
            <Link
              href="/setup"
              className="rounded-md border px-4 py-2.5 text-sm font-semibold"
              style={{ borderColor: "var(--border-strong)" }}
            >
              Xem Góc làm việc Bình Be
            </Link>
            <a
              href="https://binhbecay.com/san-deal"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border px-4 py-2.5 text-sm font-semibold"
              style={{ borderColor: "var(--border-line)", color: "var(--text-muted)" }}
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Trạm săn mã Shopee</span>
            </a>
          </div>
        </div>

        <div
          className="lg:col-span-5 rounded-lg border p-5 space-y-3"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-line)",
          }}
        >
          <div className="flex items-center justify-between border-b pb-2.5" style={{ borderColor: "var(--border-line)" }}>
            <h2 className="text-sm font-bold flex items-center gap-1.5">
              <Award className="h-4 w-4" style={{ color: "var(--brand-primary)" }} aria-hidden="true" />
              <span>Tác giả đóng góp nổi bật</span>
            </h2>
            <Link href="/dang-nhap" className="text-xs font-semibold hover:underline" style={{ color: "var(--brand-primary)" }}>
              Tham gia viết bài
            </Link>
          </div>

          <div className="divide-y text-sm" style={{ borderColor: "var(--border-line)" }}>
            {contributors.map((c) => (
              <div key={c.author_name} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-semibold truncate">{c.author_name}</div>
                  <div className="text-xs font-mono" style={{ color: "var(--text-soft)" }}>
                    {c.role === "admin" ? "Biên tập chính" : "Cộng tác viên"}
                  </div>
                </div>
                <div className="text-right font-mono text-xs shrink-0">
                  <div className="font-bold tabular-nums">{c.article_count} bài</div>
                  <div style={{ color: "var(--text-soft)" }}>
                    {c.total_views.toLocaleString("vi-VN")} lượt đọc
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
