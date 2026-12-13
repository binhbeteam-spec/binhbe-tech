"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Upload } from "lucide-react";

type VerticalPlatform = "shorts" | "tiktok" | "reels";

export function CreatorKitClient() {
  const [tab, setTab] = useState<"safezone" | "title">("safezone");
  const [platform, setPlatform] = useState<VerticalPlatform>("shorts");
  const [previewSrc, setPreviewSrc] = useState<string | null>(null);
  const [sampleText, setSampleText] = useState("TEST TRÔI CẦN TAY CẦM TRONG 10 GIÂY");

  const [ytTitle, setYtTitle] = useState("So sánh tay cầm đá FC Online 2026: GameSir 1000Hz có đáng nâng cấp?");

  const handleSelectImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreviewSrc((old) => {
      if (old) URL.revokeObjectURL(old);
      return url;
    });
  };

  const titleLen = ytTitle.trim().length;
  const mobileCut = titleLen > 52;
  const desktopCut = titleLen > 70;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 border-b pb-3" style={{ borderColor: "var(--border-line)" }}>
        <button
          type="button"
          onClick={() => setTab("safezone")}
          className="rounded-md border px-4 py-2 text-sm font-semibold transition-colors"
          style={{
            backgroundColor: tab === "safezone" ? "var(--brand-primary)" : "var(--bg-surface)",
            borderColor: tab === "safezone" ? "var(--brand-primary)" : "var(--border-line)",
            color: tab === "safezone" ? "#ffffff" : "var(--text-main)",
          }}
        >
          Kiểm tra vùng an toàn 9:16 (Shorts / TikTok)
        </button>
        <button
          type="button"
          onClick={() => setTab("title")}
          className="rounded-md border px-4 py-2 text-sm font-semibold transition-colors"
          style={{
            backgroundColor: tab === "title" ? "var(--brand-primary)" : "var(--bg-surface)",
            borderColor: tab === "title" ? "var(--brand-primary)" : "var(--border-line)",
            color: tab === "title" ? "#ffffff" : "var(--text-main)",
          }}
        >
          Đo chuẩn độ dài Tiêu đề YouTube
        </button>
      </div>

      {tab === "safezone" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div
            className="lg:col-span-5 rounded-lg border p-5 space-y-4"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
          >
            <h2 className="font-bold text-base">Cài đặt khung thử nghiệm</h2>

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
                Tải ảnh chụp khung hình 9:16 của bạn (xử lý tại máy, không gửi lên mạng)
              </label>
              <label
                className="inline-flex items-center gap-2 rounded-md border px-3.5 py-2 text-xs font-semibold cursor-pointer"
                style={{ borderColor: "var(--border-strong)" }}
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>Chọn ảnh dọc từ máy</span>
                <input type="file" accept="image/*" onChange={handleSelectImage} className="hidden" />
              </label>
            </div>

            <div>
              <label htmlFor="ck-sample" className="block text-xs font-semibold mb-1">
                Chữ mẫu thử trong vùng an toàn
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

            <div
              className="rounded border p-3 text-xs space-y-1"
              style={{ backgroundColor: "var(--bg-subtle)", borderColor: "var(--border-line)" }}
            >
              <div className="font-bold">Quy tắc đặt chữ trên video dọc:</div>
              <p style={{ color: "var(--text-muted)" }}>
                Chừa trống tối thiểu <strong>14% phía trên</strong>, <strong>18% mép phải</strong> (cụm
                nút Like/Bình luận/Chia sẻ) và <strong>24% phía dưới</strong> (tên kênh &amp; mô tả).
                Toàn bộ phụ đề nên nằm gọn trong vùng xanh an toàn ở giữa.
              </p>
            </div>

            <div className="text-xs">
              <Link
                href="/ai/blueprint-cat-shorts-vod-tu-dong-vps-yt-dlp-ffmpeg"
                className="font-semibold underline"
                style={{ color: "var(--brand-primary)" }}
              >
                Xem quy trình tự động cắt video dọc 9:16 bằng FFmpeg
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 flex justify-center">
            <div
              className="relative w-[300px] sm:w-[330px] aspect-[9/16] rounded-xl border-4 overflow-hidden select-none bg-[#181c24] text-white"
              style={{ borderColor: "#2d3544" }}
            >
              {previewSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewSrc}
                  alt="Khung hình xem trước 9:16"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full flex flex-col items-center justify-center pl-[7%] pr-[20%] py-[20%] text-center bg-[#1e2430]">
                  <span className="font-mono text-xs text-slate-400 mb-2">1080 × 1920 (9:16)</span>
                  <div className="max-w-full rounded bg-amber-400 text-slate-950 px-3 py-1.5 font-bold text-xs leading-snug break-words">
                    {sampleText}
                  </div>
                </div>
              )}

              {/* Vùng an toàn ở giữa */}
              <div
                className="absolute border-2 border-dashed border-emerald-400/80 pointer-events-none"
                style={{ top: "13%", bottom: "26%", left: "5%", right: "18%" }}
              >
                <span className="inline-block bg-emerald-600/90 text-[10px] font-mono px-1.5 py-0.5 text-white">
                  VÙNG AN TOÀN ĐẶT CHỮ
                </span>
              </div>

              {/* Vùng bị che phía trên */}
              <div className="absolute top-0 inset-x-0 h-[13%] bg-red-600/35 border-b border-red-400/70 flex items-center justify-between px-3 text-[11px] font-mono">
                <span>{platform === "shorts" ? "Shorts" : platform === "tiktok" ? "Đang Follow · Dành cho bạn" : "Reels"}</span>
                <span>Tìm kiếm</span>
              </div>

              {/* Cụm nút bên phải */}
              <div className="absolute right-1.5 bottom-[24%] w-12 py-3 rounded bg-red-600/40 border border-red-400/70 flex flex-col items-center gap-3 text-[10px] font-mono">
                <span>Thích</span>
                <span>B.luận</span>
                <span>Chia sẻ</span>
                <span>Nhạc</span>
              </div>

              {/* Vùng mô tả phía dưới */}
              <div className="absolute bottom-0 inset-x-0 h-[24%] bg-red-600/40 border-t border-red-400/70 p-3 flex flex-col justify-end text-xs">
                <div className="font-bold">@binhbetech</div>
                <div className="text-[11px] text-slate-200 line-clamp-2">
                  Mô tả video &amp; tên âm thanh nền sẽ che khu vực phía dưới này...
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "title" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div
            className="lg:col-span-6 rounded-lg border p-5 space-y-4"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
          >
            <h2 className="font-bold text-base">Kiểm tra độ dài tiêu đề YouTube</h2>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <label htmlFor="yt-title-input">Nhập tiêu đề video dự kiến</label>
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
                  ? "Trên điện thoại / cột đề xuất: Phần sau ký tự thứ 52 có thể bị rút gọn thành dấu '...' — hãy đưa từ khóa chính lên đầu câu."
                  : "Độ dài hiển thị trọn vẹn trên cả điện thoại và máy tính."}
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

          <div
            className="lg:col-span-6 rounded-lg border p-5 space-y-4"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
          >
            <h2 className="font-bold text-base">Xem trước hiển thị thực tế</h2>

            <div className="space-y-1.5">
              <div className="text-xs font-mono" style={{ color: "var(--text-soft)" }}>
                Trên trang chủ YouTube / Điện thoại (~52 ký tự đầu)
              </div>
              <div className="rounded border p-3 font-semibold text-sm" style={{ borderColor: "var(--border-line)", backgroundColor: "var(--bg-canvas)" }}>
                {ytTitle.trim().slice(0, 52)}
                {titleLen > 52 ? "..." : ""}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-mono" style={{ color: "var(--text-soft)" }}>
                Trên kết quả tìm kiếm Desktop (~70 ký tự đầu)
              </div>
              <div className="rounded border p-3 font-semibold text-sm" style={{ borderColor: "var(--border-line)", backgroundColor: "var(--bg-canvas)" }}>
                {ytTitle.trim().slice(0, 70)}
                {titleLen > 70 ? "..." : ""}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
