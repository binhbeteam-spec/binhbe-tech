"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Copy } from "lucide-react";

type Platform = "youtube" | "tiktok" | "facebook" | "twitch";
type ResolutionPreset = "1080p60" | "1440p60" | "4k60" | "1080p30" | "720p60" | "vertical1080p60";
type MotionLevel = "high" | "medium" | "low";
type EncoderHardware = "nvenc_av1" | "nvenc_h264" | "arc_av1" | "amd_amf" | "x264";

const BASE_BITRATES: Record<ResolutionPreset, { label: string; min: number; ideal: number; max: number }> = {
  "720p60": { label: "1280 × 720 @ 60fps", min: 3500, ideal: 4500, max: 6000 },
  "1080p30": { label: "1920 × 1080 @ 30fps", min: 4000, ideal: 5500, max: 7500 },
  "1080p60": { label: "1920 × 1080 @ 60fps", min: 6000, ideal: 9500, max: 12000 },
  vertical1080p60: { label: "1080 × 1920 (Dọc) @ 60fps", min: 5000, ideal: 7500, max: 10000 },
  "1440p60": { label: "2560 × 1440 @ 60fps", min: 13000, ideal: 18500, max: 24000 },
  "4k60": { label: "3840 × 2160 @ 60fps", min: 25000, ideal: 35000, max: 51000 },
};

const PLATFORM_CAPS: Record<Platform, { label: string; maxBitrate: number; audio: number; note: string }> = {
  youtube: {
    label: "YouTube Live",
    maxBitrate: 51000,
    audio: 320,
    note: "YouTube hỗ trợ tốt AV1 & bitrate cao; nên stream 1440p60 nếu mạng khỏe để kích hoạt VP9 nét hơn.",
  },
  tiktok: {
    label: "TikTok Live Studio / Stream Key",
    maxBitrate: 10000,
    audio: 192,
    note: "TikTok thường ổn định nhất trong khoảng 6.000 – 8.000 kbps với chuẩn H.264.",
  },
  facebook: {
    label: "Facebook Live",
    maxBitrate: 9000,
    audio: 192,
    note: "Facebook giới hạn chặt ingest H.264; vượt 9.000 kbps dễ bị bóp lại hoặc trễ luồng.",
  },
  twitch: {
    label: "Twitch",
    maxBitrate: 8000,
    audio: 160,
    note: "Mức ổn định khuyến nghị cho đa số kênh là 6.000 kbps (tối đa ~8.000 kbps).",
  },
};

export function StreamCalcClient() {
  const [platform, setPlatform] = useState<Platform>("youtube");
  const [resolution, setResolution] = useState<ResolutionPreset>("1080p60");
  const [motion, setMotion] = useState<MotionLevel>("high");
  const [uploadMbps, setUploadMbps] = useState<number>(35);
  const [hardware, setHardware] = useState<EncoderHardware>("nvenc_av1");
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    const resInfo = BASE_BITRATES[resolution];
    const platInfo = PLATFORM_CAPS[platform];

    let target = resInfo.ideal;
    if (motion === "high") target = Math.round(resInfo.ideal * 1.12);
    else if (motion === "low") target = Math.round(resInfo.ideal * 0.78);

    // AV1 tiết kiệm ~20% băng thông so với H.264 cho cùng độ nét
    const isAv1 = hardware === "nvenc_av1" || hardware === "arc_av1";
    const supportsAv1Platform = platform === "youtube";
    const effectiveAv1 = isAv1 && supportsAv1Platform;

    if (effectiveAv1) {
      target = Math.round(target * 0.84);
    }

    target = Math.min(target, platInfo.maxBitrate, resInfo.max);
    target = Math.max(target, Math.min(resInfo.min, platInfo.maxBitrate));

    // Giới hạn an toàn theo mạng Upload (dành tối đa 65% băng thông upload để tránh giật ping game)
    const safeCapKbps = Math.max(1500, Math.round(uploadMbps * 1000 * 0.65 - platInfo.audio));
    const networkWarning = target > safeCapKbps;
    const finalBitrate = networkWarning ? Math.round(safeCapKbps / 100) * 100 : Math.round(target / 100) * 100;

    let encoderName = "NVIDIA NVENC H.264";
    let preset = "P5: Slow (Chất lượng tốt)";
    let multipass = "Two Passes (Quarter Resolution)";
    if (effectiveAv1 && hardware === "nvenc_av1") {
      encoderName = "NVIDIA NVENC AV1";
    } else if (effectiveAv1 && hardware === "arc_av1") {
      encoderName = "Intel QuickSync AV1";
      preset = "Balanced / Quality";
      multipass = "N/A (Tắt nếu giật)";
    } else if (hardware === "amd_amf") {
      encoderName = "AMD HW H.264 (AVC)";
      preset = "Quality";
      multipass = "Enabled (nếu GPU RX 7000+)";
    } else if (hardware === "x264") {
      encoderName = "CPU x264";
      preset = "veryfast (hoặc faster nếu CPU >= 8 nhân)";
      multipass = "Không áp dụng";
    }

    const totalBandwidthMbps = ((finalBitrate + platInfo.audio) / 1000).toFixed(1);
    const recommendedResWarning =
      networkWarning && (resolution === "1440p60" || resolution === "4k60")
        ? "Mạng Upload hiện tại chưa đủ an toàn cho độ phân giải này — nên hạ về 1080p60 để giữ ping đá game ổn định."
        : null;

    return {
      encoderName,
      rateControl: "CBR (Constant Bitrate)",
      bitrateKbps: finalBitrate,
      keyframeSec: 2,
      preset,
      multipass,
      audioBitrate: platInfo.audio,
      totalBandwidthMbps,
      networkWarning,
      recommendedResWarning,
      platformNote: platInfo.note,
      av1FallbackNote:
        isAv1 && !supportsAv1Platform
          ? "Nền tảng đã chọn ưu tiên H.264 ổn định hơn AV1, hệ thống đã tự chuyển sang cấu hình H.264 tương thích."
          : null,
    };
  }, [platform, resolution, motion, uploadMbps, hardware]);

  const copyConfig = async () => {
    const text = [
      `=== THÔNG SỐ OBS GỢI Ý (binhbe.tech/tools/stream-calc) ===`,
      `Nền tảng: ${PLATFORM_CAPS[platform].label}`,
      `Độ phân giải: ${BASE_BITRATES[resolution].label}`,
      `Encoder: ${result.encoderName}`,
      `Rate Control: ${result.rateControl}`,
      `Bitrate: ${result.bitrateKbps} Kbps`,
      `Keyframe Interval: ${result.keyframeSec}s`,
      `Preset: ${result.preset}`,
      `Multipass: ${result.multipass}`,
      `Audio Bitrate: ${result.audioBitrate} Kbps`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Bỏ qua
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Cột nhập thông số đầu vào */}
      <section
        className="lg:col-span-5 rounded-lg border p-5 space-y-4"
        style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
      >
        <h2 className="font-bold text-base border-b pb-2.5" style={{ borderColor: "var(--border-line)" }}>
          1. Chọn thiết bị &amp; Đường truyền của bạn
        </h2>

        <div>
          <label htmlFor="sc-platform" className="block text-xs font-semibold mb-1">
            Nền tảng phát trực tiếp
          </label>
          <select
            id="sc-platform"
            value={platform}
            onChange={(e) => setPlatform(e.target.value as Platform)}
            className="w-full rounded-md border px-3 py-2 text-sm"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
          >
            <option value="youtube">YouTube Live</option>
            <option value="tiktok">TikTok Live</option>
            <option value="facebook">Facebook Live</option>
            <option value="twitch">Twitch</option>
          </select>
        </div>

        <div>
          <label htmlFor="sc-res" className="block text-xs font-semibold mb-1">
            Độ phân giải &amp; Khung hình đầu ra (Output)
          </label>
          <select
            id="sc-res"
            value={resolution}
            onChange={(e) => setResolution(e.target.value as ResolutionPreset)}
            className="w-full rounded-md border px-3 py-2 text-sm"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
          >
            {Object.entries(BASE_BITRATES).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="sc-motion" className="block text-xs font-semibold mb-1">
            Mức độ chuyển động nội dung
          </label>
          <select
            id="sc-motion"
            value={motion}
            onChange={(e) => setMotion(e.target.value as MotionLevel)}
            className="w-full rounded-md border px-3 py-2 text-sm"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
          >
            <option value="high">Cao (FC Online, game bắn súng FPS, đua xe)</option>
            <option value="medium">Trung bình (Game nhập vai, MOBA)</option>
            <option value="low">Thấp (Talkshow, chia sẻ màn hình, đọc tin)</option>
          </select>
        </div>

        <div>
          <label htmlFor="sc-hw" className="block text-xs font-semibold mb-1">
            Card đồ họa / Bộ mã hóa (Encoder)
          </label>
          <select
            id="sc-hw"
            value={hardware}
            onChange={(e) => setHardware(e.target.value as EncoderHardware)}
            className="w-full rounded-md border px-3 py-2 text-sm"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
          >
            <option value="nvenc_av1">NVIDIA RTX 40 / 50 Series (Hỗ trợ AV1)</option>
            <option value="nvenc_h264">NVIDIA GTX / RTX 20-30 Series (NVENC H.264)</option>
            <option value="arc_av1">Intel Arc (QuickSync AV1)</option>
            <option value="amd_amf">AMD Radeon (AMF H.264)</option>
            <option value="x264">CPU x264 (Không dùng card rời)</option>
          </select>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs font-semibold mb-1">
            <label htmlFor="sc-upload">Tốc độ mạng Upload thực tế (Speedtest)</label>
            <span className="font-mono tabular-nums" style={{ color: "var(--brand-primary)" }}>
              {uploadMbps} Mbps
            </span>
          </div>
          <input
            id="sc-upload"
            type="range"
            min={5}
            max={150}
            step={1}
            value={uploadMbps}
            onChange={(e) => setUploadMbps(Number(e.target.value))}
            className="w-full"
          />
          <div className="flex justify-between text-[11px] font-mono" style={{ color: "var(--text-soft)" }}>
            <span>5 Mbps</span>
            <span>50 Mbps</span>
            <span>150 Mbps</span>
          </div>
        </div>
      </section>

      {/* Cột kết quả OBS Settings */}
      <section className="lg:col-span-7 space-y-4">
        <div
          className="rounded-lg border overflow-hidden"
          style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-strong)" }}
        >
          <div
            className="border-b px-5 py-3.5 flex flex-wrap items-center justify-between gap-2"
            style={{ borderColor: "var(--border-line)", backgroundColor: "var(--bg-subtle)" }}
          >
            <h2 className="font-bold text-base">2. Thông số điền vào OBS (Settings → Output)</h2>
            <button
              type="button"
              onClick={copyConfig}
              className="inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-semibold"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: copied ? "var(--status-ok)" : "var(--border-strong)",
                color: copied ? "var(--status-ok)" : "var(--text-main)",
              }}
            >
              {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
              <span>{copied ? "Đã sao chép thông số" : "Sao chép cấu hình"}</span>
            </button>
          </div>

          <div className="divide-y text-sm" style={{ borderColor: "var(--border-line)" }}>
            {[
              { k: "Encoder", v: result.encoderName },
              { k: "Rate Control", v: result.rateControl },
              { k: "Bitrate", v: `${result.bitrateKbps.toLocaleString("vi-VN")} Kbps` },
              { k: "Keyframe Interval", v: `${result.keyframeSec} giây (2s)` },
              { k: "Preset", v: result.preset },
              { k: "Multipass Mode", v: result.multipass },
              { k: "Audio Bitrate", v: `${result.audioBitrate} Kbps (48 kHz)` },
              {
                k: "Băng thông Upload tiêu thụ",
                v: `~${result.totalBandwidthMbps} Mbps / ${uploadMbps} Mbps khả dụng`,
              },
            ].map((row) => (
              <div key={row.k} className="px-5 py-3 grid grid-cols-1 sm:grid-cols-2 gap-1">
                <span className="font-semibold" style={{ color: "var(--text-muted)" }}>
                  {row.k}
                </span>
                <span className="font-mono font-bold tabular-nums">{row.v}</span>
              </div>
            ))}
          </div>
        </div>

        {(result.recommendedResWarning || result.av1FallbackNote) && (
          <div
            role="status"
            className="rounded-lg border p-4 text-xs space-y-1.5"
            style={{
              borderColor: "var(--status-warn)",
              backgroundColor: "#fffbeb",
              color: "#78350f",
            }}
          >
            {result.recommendedResWarning && <p className="font-semibold">{result.recommendedResWarning}</p>}
            {result.av1FallbackNote && <p>{result.av1FallbackNote}</p>}
          </div>
        )}

        <div
          className="rounded-lg border p-4 space-y-3 text-sm"
          style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
        >
          <p style={{ color: "var(--text-muted)" }}>{result.platformNote}</p>
          <div className="flex flex-wrap gap-3 text-xs font-semibold">
            <Link
              href="/wiki/thiet-lap-obs-youtube-live-nvenc-av1-1080p60-1440p60"
              className="underline"
              style={{ color: "var(--brand-primary)" }}
            >
              Xem hướng dẫn chi tiết OBS trên Tech Wiki
            </Link>
            <Link
              href="/wiki/xu-ly-tieng-vang-echo-phong-ngu-khi-livestream"
              className="underline"
              style={{ color: "var(--brand-primary)" }}
            >
              Cách xử lý tiếng vang phòng ngủ khi live
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
