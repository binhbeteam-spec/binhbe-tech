"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Copy, Upload } from "lucide-react";

type VerticalPlatform = "shorts" | "tiktok" | "reels";

function parseTimestampSeconds(ts: string): number | null {
  const parts = ts.split(":").map((n) => Number(n));
  if (parts.some((n) => !Number.isInteger(n) || n < 0)) return null;
  if (parts.length === 2) {
    if (parts[1] >= 60) return null;
    return parts[0] * 60 + parts[1];
  }
  if (parts.length === 3) {
    if (parts[1] >= 60 || parts[2] >= 60) return null;
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  return null;
}

export function CreatorKitClient() {
  const [tab, setTab] = useState<"safezone" | "packaging" | "chapters">("safezone");

  // Tab 1: Safe Zone 9:16
  const [platform, setPlatform] = useState<VerticalPlatform>("shorts");
  const [mediaSrc, setMediaSrc] = useState<string | null>(null);
  const [mediaKind, setMediaKind] = useState<"image" | "video">("image");
  const [sampleText, setSampleText] = useState("TEST TRÔI CẦN TAY CẦM TRONG 10 GIÂY");
  const [subtitleText, setSubtitleText] = useState("Đo ngay trên trình duyệt tại binhbe.tech");
  const [overlayOpacity, setOverlayOpacity] = useState<number>(40);

  // Tab 2: YouTube Packaging (Thumbnail + Title)
  const [ytTitle, setYtTitle] = useState(
    "So sánh tay cầm đá FC Online 2026: GameSir 1000Hz có đáng nâng cấp?"
  );
  const [ytChannel, setYtChannel] = useState("Bình Be Tech");
  const [ytDesc, setYtDesc] = useState(
    "Đo thực tế polling rate 1000Hz, độ trễ analog và độ bền cần TMR sau 6 tháng cày FC Online. Link tool test miễn phí bên dưới."
  );
  const [ytDarkPreview, setYtDarkPreview] = useState(true);
  const [thumbSrc, setThumbSrc] = useState<string | null>(null);

  // Tab 3: Chapters Validator
  const [chaptersInput, setChaptersInput] = useState(
    "00:00 Giới thiệu & Mở hộp\n01:15 Đo thực tế Polling Rate 1000Hz\n03:40 So sánh độ tròn Analog vs Xbox\n06:20 Tổng kết: Ai nên mua?"
  );
  const [copiedChapters, setCopiedChapters] = useState(false);

  const handleSelectMedia = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const url = URL.createObjectURL(file);
    setMediaKind(file.type.startsWith("video/") ? "video" : "image");
    setMediaSrc((old) => {
      if (old) URL.revokeObjectURL(old);
      return url;
    });
  };

  const handleSelectThumb = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const url = URL.createObjectURL(file);
    setThumbSrc((old) => {
      if (old) URL.revokeObjectURL(old);
      return url;
    });
  };

  const chaptersCheck = useMemo(() => {
    const lines = chaptersInput
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const errors: string[] = [];
    const parsed: { ts: string; sec: number; title: string }[] = [];

    lines.forEach((line, idx) => {
      const m = line.match(/^(\d{1,2}:\d{2}(?::\d{2})?)\s+(.+)$/);
      if (!m) {
        errors.push(`Dòng ${idx + 1}: Sai định dạng (cần dạng "00:00 Tên mục").`);
        return;
      }
      const sec = parseTimestampSeconds(m[1]);
      if (sec === null) {
        errors.push(`Dòng ${idx + 1}: Mốc thời gian "${m[1]}" không hợp lệ.`);
        return;
      }
      parsed.push({ ts: m[1], sec, title: m[2].trim() });
    });

    if (parsed.length < 3) {
      errors.push("YouTube yêu cầu tối thiểu 3 mốc thời gian (chapters).");
    }
    if (parsed.length > 0 && parsed[0].sec !== 0) {
      errors.push("Mốc đầu tiên bắt buộc phải bắt đầu từ 00:00.");
    }
    for (let i = 1; i < parsed.length; i++) {
      if (parsed[i].sec <= parsed[i - 1].sec) {
        errors.push(`Mốc "${parsed[i].ts}" phải lớn hơn mốc trước đó "${parsed[i - 1].ts}".`);
      } else if (parsed[i].sec - parsed[i - 1].sec < 10) {
        errors.push(`Khoảng cách giữa "${parsed[i - 1].ts}" và "${parsed[i].ts}" dưới 10 giây (YouTube có thể bỏ qua).`);
      }
    }

    return { parsed, errors, valid: errors.length === 0 && parsed.length >= 3 };
  }, [chaptersInput]);

  const titleLen = ytTitle.trim().length;
  const mobileCut = titleLen > 52;
  const desktopCut = titleLen > 70;

  const copyChapters = async () => {
    try {
      await navigator.clipboard.writeText(
        chaptersCheck.parsed.map((c) => `${c.ts} ${c.title}`).join("\n")
      );
      setCopiedChapters(true);
      setTimeout(() => setCopiedChapters(false), 1800);
    } catch {
      // Bỏ qua
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 border-b pb-3" style={{ borderColor: "var(--border-line)" }}>
        {[
          { id: "safezone", label: "Khung an toàn 9:16 (Ảnh & Video)" },
          { id: "packaging", label: "Thử Thumbnail & Tiêu đề YouTube" },
          { id: "chapters", label: "Kiểm tra Mốc thời gian (Chapters)" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className="rounded-md border px-3.5 py-2 text-sm font-semibold transition-colors"
            style={{
              backgroundColor: tab === t.id ? "var(--brand-primary)" : "var(--bg-surface)",
              borderColor: tab === t.id ? "var(--brand-primary)" : "var(--border-line)",
              color: tab === t.id ? "#ffffff" : "var(--text-main)",
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: SAFE ZONE 9:16 */}
      {tab === "safezone" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div
            className="lg:col-span-5 rounded-lg border p-5 space-y-4"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
          >
            <h2 className="font-bold text-base">Cài đặt khung thử nghiệm 9:16</h2>

            <div>
              <div className="text-xs font-semibold mb-1.5">Nền tảng kiểm tra</div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "shorts", label: "YT Shorts" },
                    { id: "tiktok", label: "TikTok" },
                    { id: "reels", label: "FB Reels" },
                  ] as const
                ).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPlatform(p.id)}
                    className="rounded border py-2 text-xs font-semibold"
                    style={{
                      backgroundColor: platform === p.id ? "var(--brand-primary)" : "var(--bg-surface)",
                      borderColor: platform === p.id ? "var(--brand-primary)" : "var(--border-strong)",
                      color: platform === p.id ? "#ffffff" : "var(--text-main)",
                    }}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Tải Ảnh hoặc Video dọc (.mp4 / .webm) để tua kiểm tra từng giây (xử lý tại máy)
              </label>
              <label
                className="inline-flex items-center gap-2 rounded-md border px-3.5 py-2 text-xs font-semibold cursor-pointer"
                style={{ borderColor: "var(--border-strong)" }}
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>Chọn Ảnh hoặc Video từ máy</span>
                <input type="file" accept="image/*,video/mp4,video/webm" onChange={handleSelectMedia} className="hidden" />
              </label>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <label htmlFor="ck-opacity">Độ đậm vùng cảnh báo đỏ</label>
                <span className="font-mono">{overlayOpacity}%</span>
              </div>
              <input
                id="ck-opacity"
                type="range"
                min={10}
                max={75}
                value={overlayOpacity}
                onChange={(e) => setOverlayOpacity(Number(e.target.value))}
                className="w-full"
              />
            </div>

            <div>
              <label htmlFor="ck-sample" className="block text-xs font-semibold mb-1">
                Tiêu đề mẫu trong vùng an toàn
              </label>
              <input
                id="ck-sample"
                type="text"
                value={sampleText}
                onChange={(e) => setSampleText(e.target.value)}
                className="w-full rounded-md border px-3 py-2 text-sm"
                style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
              />
            </div>

            <div>
              <label htmlFor="ck-sub" className="block text-xs font-semibold mb-1">
                Phụ đề mẫu phía dưới
              </label>
              <input
                id="ck-sub"
                type="text"
                value={subtitleText}
                onChange={(e) => setSubtitleText(e.target.value)}
                className="w-full rounded-md border px-3 py-2 text-sm"
                style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
              />
            </div>

            <div className="text-xs">
              <Link
                href="/ai/blueprint-cat-shorts-vod-tu-dong-vps-yt-dlp-ffmpeg"
                className="font-semibold underline"
                style={{ color: "var(--brand-primary)" }}
              >
                Xem quy trình tự động cắt video dọc 9:16 bằng FFmpeg trên VPS
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 flex justify-center">
            <div
              className="relative w-[300px] sm:w-[330px] aspect-[9/16] rounded-xl border-4 overflow-hidden select-none bg-[#181c24] text-white"
              style={{ borderColor: "#2d3544" }}
            >
              {mediaSrc ? (
                mediaKind === "video" ? (
                  <video src={mediaSrc} controls loop muted playsInline className="h-full w-full object-cover" />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={mediaSrc} alt="Khung hình xem trước 9:16" className="h-full w-full object-cover" />
                )
              ) : (
                <div className="h-full w-full flex flex-col items-center justify-center gap-3 pl-[7%] pr-[20%] py-[20%] text-center bg-[#1e2430]">
                  <span className="font-mono text-xs text-slate-400">1080 × 1920 (9:16)</span>
                  <div className="max-w-full rounded bg-amber-400 text-slate-950 px-3 py-1.5 font-bold text-xs leading-snug break-words">
                    {sampleText}
                  </div>
                  <div className="max-w-full rounded bg-black/75 text-white px-2.5 py-1 text-[11px] leading-snug break-words">
                    {subtitleText}
                  </div>
                </div>
              )}

              {/* Vùng an toàn xanh */}
              <div
                className="absolute border-2 border-dashed border-emerald-400/85 pointer-events-none"
                style={{ top: "13%", bottom: "26%", left: "5%", right: "18%" }}
              >
                <span className="inline-block bg-emerald-600/90 text-[10px] font-mono px-1.5 py-0.5 text-white">
                  VÙNG AN TOÀN ĐẶT CHỮ
                </span>
              </div>

              {/* Vùng đỏ trên */}
              <div
                className="absolute top-0 inset-x-0 h-[13%] border-b border-red-400/70 flex items-center justify-between px-3 text-[11px] font-mono pointer-events-none"
                style={{ backgroundColor: `rgba(220, 38, 38, ${overlayOpacity / 100})` }}
              >
                <span>{platform === "shorts" ? "Shorts" : platform === "tiktok" ? "Dành cho bạn" : "Reels"}</span>
                <span>Tìm kiếm</span>
              </div>

              {/* Cột nút phải */}
              <div
                className="absolute right-1.5 bottom-[24%] w-12 py-3 rounded border border-red-400/70 flex flex-col items-center gap-3 text-[10px] font-mono pointer-events-none"
                style={{ backgroundColor: `rgba(220, 38, 38, ${overlayOpacity / 100})` }}
              >
                <span>Thích</span>
                <span>B.luận</span>
                <span>Chia sẻ</span>
                <span>Nhạc</span>
              </div>

              {/* Vùng mô tả dưới */}
              <div
                className="absolute bottom-0 inset-x-0 h-[24%] border-t border-red-400/70 p-3 flex flex-col justify-end text-xs pointer-events-none"
                style={{ backgroundColor: `rgba(220, 38, 38, ${overlayOpacity / 100})` }}
              >
                <div className="font-bold">@binhbetech</div>
                <div className="text-[11px] text-slate-200 line-clamp-2">
                  Tên kênh, mô tả &amp; thanh âm thanh che khu vực 24% phía dưới...
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: YOUTUBE PACKAGING LAB */}
      {tab === "packaging" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div
            className="lg:col-span-5 rounded-lg border p-5 space-y-4"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-base">Nhập Tiêu đề &amp; Thumbnail</h2>
              <button
                type="button"
                onClick={() => setYtDarkPreview((v) => !v)}
                className="rounded border px-2.5 py-1 text-xs font-semibold"
                style={{ borderColor: "var(--border-strong)" }}
              >
                Nền YT: {ytDarkPreview ? "Tối" : "Sáng"}
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Tải ảnh Thumbnail 16:9 thử nghiệm</label>
              <label
                className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-xs font-semibold cursor-pointer"
                style={{ borderColor: "var(--border-strong)" }}
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Chọn ảnh Thumbnail (1280×720)</span>
                <input type="file" accept="image/*" onChange={handleSelectThumb} className="hidden" />
              </label>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <label htmlFor="yt-title-input">Tiêu đề video</label>
                <span className="font-mono tabular-nums">{titleLen} / 100 ký tự</span>
              </div>
              <textarea
                id="yt-title-input"
                rows={3}
                maxLength={100}
                value={ytTitle}
                onChange={(e) => setYtTitle(e.target.value)}
                className="w-full rounded-md border px-3 py-2 text-sm"
                style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
              />
            </div>

            <div>
              <label htmlFor="yt-channel" className="block text-xs font-semibold mb-1">
                Tên kênh hiển thị
              </label>
              <input
                id="yt-channel"
                type="text"
                value={ytChannel}
                onChange={(e) => setYtChannel(e.target.value)}
                className="w-full rounded-md border px-3 py-1.5 text-sm"
                style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
              />
            </div>

            <div>
              <label htmlFor="yt-desc" className="block text-xs font-semibold mb-1">
                2 dòng mô tả đầu tiên (hiển thị trên kết quả tìm kiếm)
              </label>
              <textarea
                id="yt-desc"
                rows={2}
                value={ytDesc}
                onChange={(e) => setYtDesc(e.target.value)}
                className="w-full rounded-md border px-3 py-1.5 text-xs"
                style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
              />
            </div>

            <div className="space-y-2 text-xs">
              <div
                className="rounded border px-3 py-2 font-medium"
                style={{
                  borderColor: mobileCut ? "var(--status-warn)" : "var(--status-ok)",
                  backgroundColor: mobileCut ? "#fffbeb" : "#f0fdf4",
                  color: mobileCut ? "#78350f" : "#14532d",
                }}
              >
                {mobileCut
                  ? "Trên điện thoại: Phần sau ký tự thứ 52 có thể bị rút gọn thành '...' — hãy đưa từ khóa quan trọng nhất lên đầu."
                  : "Tiêu đề hiển thị trọn vẹn trên cả điện thoại lẫn máy tính."}
              </div>
              {desktopCut && (
                <div
                  className="rounded border px-3 py-2 font-medium"
                  style={{ borderColor: "var(--status-err)", backgroundColor: "#fef2f2", color: "#991b1b" }}
                >
                  Vượt ngưỡng 70 ký tự trên kết quả tìm kiếm Google / Desktop.
                </div>
              )}
            </div>
          </div>

          {/* Xem trước mô phỏng giao diện YouTube */}
          <div className="lg:col-span-7 space-y-4">
            <div
              className="rounded-lg border p-5 space-y-5"
              style={{
                backgroundColor: ytDarkPreview ? "#0f0f0f" : "#ffffff",
                color: ytDarkPreview ? "#f1f1f1" : "#0f0f0f",
                borderColor: "var(--border-strong)",
              }}
            >
              <div className="text-xs font-mono opacity-70">Mô phỏng Trang chủ YouTube (Desktop Card)</div>
              <div className="max-w-[360px] space-y-2.5">
                <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-slate-800 flex items-center justify-center">
                  {thumbSrc ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={thumbSrc} alt="Thumbnail xem trước" className="h-full w-full object-cover" />
                  ) : (
                    <span className="font-mono text-xs text-slate-300 px-4 text-center">
                      1280 × 720 Thumbnail Preview
                    </span>
                  )}
                  <span className="absolute bottom-1.5 right-1.5 rounded bg-black/85 px-1.5 py-0.5 font-mono text-[11px] font-bold text-white">
                    12:48
                  </span>
                </div>
                <div className="flex gap-2.5">
                  <div className="h-9 w-9 rounded-full bg-[#0f4c81] text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                    BB
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <div className="font-semibold text-sm leading-snug line-clamp-2">{ytTitle}</div>
                    <div className="text-xs opacity-70">{ytChannel}</div>
                    <div className="text-xs opacity-70">18 N lượt xem · 2 giờ trước</div>
                  </div>
                </div>
              </div>

              <div className="border-t pt-4 space-y-2" style={{ borderColor: ytDarkPreview ? "#272727" : "#e5e7eb" }}>
                <div className="text-xs font-mono opacity-70">Mô phỏng Kết quả Tìm kiếm (Desktop)</div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative aspect-video w-full sm:w-56 shrink-0 rounded-lg overflow-hidden bg-slate-800 flex items-center justify-center">
                    {thumbSrc ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={thumbSrc} alt="Thumbnail tìm kiếm" className="h-full w-full object-cover" />
                    ) : (
                      <span className="font-mono text-[11px] text-slate-300">Thumbnail 16:9</span>
                    )}
                    <span className="absolute bottom-1 right-1 rounded bg-black/85 px-1 py-0.5 font-mono text-[10px] font-bold text-white">
                      12:48
                    </span>
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="font-semibold text-sm leading-snug">
                      {ytTitle.trim().slice(0, 70)}
                      {titleLen > 70 ? "..." : ""}
                    </div>
                    <div className="text-xs opacity-70">18 N lượt xem · 2 giờ trước · {ytChannel}</div>
                    <p className="text-xs opacity-75 line-clamp-2">{ytDesc}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CHAPTERS VALIDATOR */}
      {tab === "chapters" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div
            className="lg:col-span-6 rounded-lg border p-5 space-y-3"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
          >
            <label htmlFor="yt-chapters" className="block font-bold text-sm">
              Dán danh sách mốc thời gian (mỗi mốc 1 dòng)
            </label>
            <textarea
              id="yt-chapters"
              rows={8}
              value={chaptersInput}
              onChange={(e) => setChaptersInput(e.target.value)}
              className="w-full rounded-md border px-3 py-2 font-mono text-xs leading-relaxed"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
            />
          </div>

          <div
            className="lg:col-span-6 rounded-lg border p-5 space-y-4"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-sm">Kết quả kiểm tra chuẩn YouTube</h2>
              {chaptersCheck.valid && (
                <button
                  type="button"
                  onClick={copyChapters}
                  className="inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs font-semibold"
                  style={{ borderColor: "var(--border-strong)" }}
                >
                  {copiedChapters ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span>{copiedChapters ? "Đã sao chép" : "Sao chép dán vào Mô tả"}</span>
                </button>
              )}
            </div>

            {chaptersCheck.valid ? (
              <div
                className="rounded border px-3 py-2 text-xs font-semibold"
                style={{ borderColor: "var(--status-ok)", backgroundColor: "#f0fdf4", color: "#14532d" }}
              >
                Hợp lệ 100%! Đủ {chaptersCheck.parsed.length} mốc thời gian chuẩn quy định YouTube.
              </div>
            ) : (
              <ul
                className="rounded border px-3 py-2.5 text-xs space-y-1 list-disc pl-6"
                style={{ borderColor: "var(--status-err)", backgroundColor: "#fef2f2", color: "#991b1b" }}
              >
                {chaptersCheck.errors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            )}

            <div className="divide-y text-xs" style={{ borderColor: "var(--border-line)" }}>
              {chaptersCheck.parsed.map((c, i) => (
                <div key={i} className="py-2 flex items-center gap-3">
                  <span className="font-mono font-bold px-2 py-0.5 rounded" style={{ backgroundColor: "var(--brand-tint)", color: "var(--brand-primary)" }}>
                    {c.ts}
                  </span>
                  <span className="font-medium">{c.title}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
