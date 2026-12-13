"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Camera, ExternalLink, RotateCcw, ShoppingBag, Vibrate } from "lucide-react";

type LayoutStyle = "xbox" | "dualsense" | "gamesir";

interface StickStats {
  x: number;
  y: number;
  maxMag: number;
  avgErrorPct: number;
  samplesCount: number;
  sectors: number[];
  trail: { x: number; y: number }[];
}

const SECTORS = 36;

function createEmptyStick(): StickStats {
  return {
    x: 0,
    y: 0,
    maxMag: 0,
    avgErrorPct: 0,
    samplesCount: 0,
    sectors: new Array(SECTORS).fill(0),
    trail: [],
  };
}

const BUTTON_LABELS: Record<LayoutStyle, string[]> = {
  xbox: [
    "A",
    "B",
    "X",
    "Y",
    "LB",
    "RB",
    "LT",
    "RT",
    "View",
    "Menu",
    "LS",
    "RS",
    "Lên",
    "Xuống",
    "Trái",
    "Phải",
    "Xbox",
  ],
  dualsense: [
    "✕",
    "○",
    "□",
    "△",
    "L1",
    "R1",
    "L2",
    "R2",
    "Create",
    "Options",
    "L3",
    "R3",
    "Lên",
    "Xuống",
    "Trái",
    "Phải",
    "PS",
  ],
  gamesir: [
    "A",
    "B",
    "X",
    "Y",
    "LB",
    "RB",
    "LT",
    "RT",
    "Select",
    "Start",
    "L3",
    "R3",
    "Lên",
    "Xuống",
    "Trái",
    "Phải",
    "Home",
  ],
};

interface LiveGamepadSnapshot {
  index: number;
  id: string;
  buttons: { pressed: boolean; value: number }[];
  axes: number[];
  hasRumble: boolean;
}

export function GamepadTesterClient() {
  const [layout, setLayout] = useState<LayoutStyle>("gamesir");
  const [connectedPads, setConnectedPads] = useState<{ index: number; id: string }[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [snapshot, setSnapshot] = useState<LiveGamepadSnapshot | null>(null);

  const [leftStick, setLeftStick] = useState<StickStats>(createEmptyStick);
  const [rightStick, setRightStick] = useState<StickStats>(createEmptyStick);
  const [pollingHz, setPollingHz] = useState<number>(0);
  const [avgIntervalMs, setAvgIntervalMs] = useState<number>(0);
  const [rumbleStatus, setRumbleStatus] = useState<string>("");

  const leftDataRef = useRef<StickStats>(createEmptyStick());
  const rightDataRef = useRef<StickStats>(createEmptyStick());
  const prevStateSignatureRef = useRef<string>("");
  const lastChangeTsRef = useRef<number>(0);
  const intervalsRef = useRef<number[]>([]);
  const leftTrailRef = useRef<{ x: number; y: number }[]>([]);
  const rightTrailRef = useRef<{ x: number; y: number }[]>([]);

  const resetCircularity = useCallback(() => {
    leftDataRef.current = createEmptyStick();
    rightDataRef.current = createEmptyStick();
    leftTrailRef.current = [];
    rightTrailRef.current = [];
    intervalsRef.current = [];
    setLeftStick(createEmptyStick());
    setRightStick(createEmptyStick());
    setPollingHz(0);
    setAvgIntervalMs(0);
  }, []);

  const refreshPadList = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.getGamepads) return;
    const pads = Array.from(navigator.getGamepads()).filter(
      (g): g is Gamepad => g !== null && g.connected
    );
    setConnectedPads(pads.map((p) => ({ index: p.index, id: p.id })));
    if (pads.length > 0 && !pads.some((p) => p.index === selectedIndex)) {
      setSelectedIndex(pads[0].index);
    }
  }, [selectedIndex]);

  useEffect(() => {
    const onConnect = () => refreshPadList();
    const onDisconnect = () => refreshPadList();
    window.addEventListener("gamepadconnected", onConnect);
    window.addEventListener("gamepaddisconnected", onDisconnect);
    const timer = window.setTimeout(refreshPadList, 0);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("gamepadconnected", onConnect);
      window.removeEventListener("gamepaddisconnected", onDisconnect);
    };
  }, [refreshPadList]);

  useEffect(() => {
    let rafId = 0;

    const updateStickStats = (
      x: number,
      y: number,
      ref: React.MutableRefObject<StickStats>,
      trailRef: React.MutableRefObject<{ x: number; y: number }[]>
    ) => {
      const mag = Math.hypot(x, y);
      const st = ref.current;
      st.x = x;
      st.y = y;
      if (mag > st.maxMag) st.maxMag = mag;

      if (mag > 0.72) {
        const angle = Math.atan2(y, x); // -PI..PI
        const norm = (angle + Math.PI) / (2 * Math.PI);
        const sectorIdx = Math.min(SECTORS - 1, Math.floor(norm * SECTORS));
        if (mag > st.sectors[sectorIdx]) {
          st.sectors[sectorIdx] = Math.min(mag, 1.35);
        }
        const activeSectors = st.sectors.filter((v) => v > 0.72);
        if (activeSectors.length > 0) {
          const totalErr = activeSectors.reduce((acc, v) => acc + Math.abs(v - 1), 0);
          st.avgErrorPct = (totalErr / activeSectors.length) * 100;
          st.samplesCount = activeSectors.length;
        }
      }

      if (mag > 0.15) {
        const last = trailRef.current[trailRef.current.length - 1];
        if (!last || Math.hypot(x - last.x, y - last.y) > 0.03) {
          trailRef.current.push({ x, y });
          if (trailRef.current.length > 350) trailRef.current.shift();
        }
      }
    };

    const tick = (now: number) => {
      if (typeof navigator !== "undefined" && navigator.getGamepads) {
        const pads = navigator.getGamepads();
        const pad = pads[selectedIndex] || Array.from(pads).find((p) => p && p.connected);

        if (pad && pad.connected) {
          const axes = Array.from(pad.axes);
          const buttons = pad.buttons.map((b) => ({ pressed: b.pressed, value: b.value }));

          const sig = `${axes.map((a) => a.toFixed(4)).join(",")}|${buttons
            .map((b) => `${b.pressed ? 1 : 0}:${b.value.toFixed(2)}`)
            .join(",")}`;

          if (sig !== prevStateSignatureRef.current) {
            if (lastChangeTsRef.current > 0) {
              const dt = now - lastChangeTsRef.current;
              if (dt >= 0.4 && dt <= 120) {
                intervalsRef.current.push(dt);
                if (intervalsRef.current.length > 60) intervalsRef.current.shift();
                const avg =
                  intervalsRef.current.reduce((s, v) => s + v, 0) / intervalsRef.current.length;
                setAvgIntervalMs(avg);
                setPollingHz(Math.round(1000 / avg));
              }
            }
            lastChangeTsRef.current = now;
            prevStateSignatureRef.current = sig;
          }

          updateStickStats(axes[0] || 0, axes[1] || 0, leftDataRef, leftTrailRef);
          updateStickStats(axes[2] || 0, axes[3] || 0, rightDataRef, rightTrailRef);

          setLeftStick({
            ...leftDataRef.current,
            sectors: [...leftDataRef.current.sectors],
            trail: [...leftTrailRef.current],
          });
          setRightStick({
            ...rightDataRef.current,
            sectors: [...rightDataRef.current.sectors],
            trail: [...rightTrailRef.current],
          });
          setSnapshot({
            index: pad.index,
            id: pad.id,
            axes,
            buttons,
            hasRumble: Boolean(
              (pad as Gamepad & { vibrationActuator?: { playEffect?: unknown } }).vibrationActuator
                ?.playEffect
            ),
          });
        } else {
          setSnapshot(null);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [selectedIndex]);

  const triggerRumble = async (strong: number, weak: number) => {
    const pads = navigator.getGamepads?.();
    const pad = pads?.[selectedIndex] as
      | (Gamepad & {
          vibrationActuator?: {
            playEffect: (
              type: string,
              params: { duration: number; strongMagnitude: number; weakMagnitude: number }
            ) => Promise<string>;
          };
        })
      | null;

    if (!pad?.vibrationActuator?.playEffect) {
      setRumbleStatus("Trình duyệt hoặc tay cầm hiện tại không hỗ trợ API rung Web Gamepad.");
      return;
    }

    try {
      await pad.vibrationActuator.playEffect("dual-rumble", {
        duration: 450,
        strongMagnitude: strong,
        weakMagnitude: weak,
      });
      setRumbleStatus("Đã kích hoạt rung thử trong 450ms.");
    } catch {
      setRumbleStatus("Không kích hoạt được motor rung trên thiết bị này.");
    }
  };

  const exportSnapshotPng = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 920;
    canvas.height = 480;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#0f4c81";
    ctx.lineWidth = 4;
    ctx.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);

    ctx.fillStyle = "#111827";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText("BÁO CÁO KIỂM TRA TAY CẦM — binhbe.tech", 36, 56);

    ctx.fillStyle = "#4b5563";
    ctx.font = "16px monospace";
    ctx.fillText(`Thiết bị: ${snapshot?.id || "Chưa kết nối"}`, 36, 90);
    ctx.fillText(`Tốc độ quét đo trên trình duyệt: ${pollingHz} Hz (${avgIntervalMs.toFixed(2)} ms)`, 36, 120);

    ctx.fillStyle = "#111827";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("Cần trái (LS)", 36, 175);
    ctx.font = "16px monospace";
    ctx.fillText(`Trục nghỉ X/Y: ${leftStick.x.toFixed(4)} / ${leftStick.y.toFixed(4)}`, 36, 205);
    ctx.fillText(`Độ lệch tròn TB: ${leftStick.avgErrorPct.toFixed(2)}%`, 36, 232);

    ctx.font = "bold 18px sans-serif";
    ctx.fillText("Cần phải (RS)", 480, 175);
    ctx.font = "16px monospace";
    ctx.fillText(`Trục nghỉ X/Y: ${rightStick.x.toFixed(4)} / ${rightStick.y.toFixed(4)}`, 480, 205);
    ctx.fillText(`Độ lệch tròn TB: ${rightStick.avgErrorPct.toFixed(2)}%`, 480, 232);

    const driftVal = Math.max(
      Math.hypot(leftStick.x, leftStick.y),
      Math.hypot(rightStick.x, rightStick.y)
    );
    ctx.fillStyle = driftVal > 0.06 ? "#b91c1c" : "#15803d";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText(
      driftVal > 0.06
        ? `Cảnh báo: Phát hiện lệch tâm ${(driftVal * 100).toFixed(1)}% (nên chỉnh Deadzone hoặc vệ sinh cần)`
        : `Trạng thái tâm nghỉ ổn định (${(driftVal * 100).toFixed(1)}%)`,
      36,
      310
    );

    ctx.fillStyle = "#6b7280";
    ctx.font = "14px sans-serif";
    ctx.fillText("Tạo trực tiếp tại https://binhbe.tech/tools/gamepad-tester", 36, 435);

    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = "ket-qua-tay-cam-binhbe-tech.png";
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const labels = BUTTON_LABELS[layout];
  const leftDrift = Math.hypot(leftStick.x, leftStick.y);
  const rightDrift = Math.hypot(rightStick.x, rightStick.y);
  const maxDrift = Math.max(leftDrift, rightDrift);
  const recommendedDeadzone = Math.max(5, Math.min(25, Math.ceil(maxDrift * 100) + 3));

  const renderStickVisualizer = (title: string, stats: StickStats) => {
    const cx = 110;
    const cy = 110;
    const r = 82;
    const dotX = cx + stats.x * r;
    const dotY = cy + stats.y * r;
    const trail = stats.trail;

    const sectorPath = stats.sectors
      .map((mag, idx) => {
        const angle = -Math.PI + ((idx + 0.5) / SECTORS) * 2 * Math.PI;
        const rad = Math.max(0, mag) * r;
        const px = cx + Math.cos(angle) * rad;
        const py = cy + Math.sin(angle) * rad;
        return `${idx === 0 ? "M" : "L"} ${px.toFixed(1)} ${py.toFixed(1)}`;
      })
      .join(" ");

    return (
      <div
        className="rounded-lg border p-4 space-y-3"
        style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-sm">{title}</h2>
          <span className="font-mono text-xs tabular-nums" style={{ color: "var(--brand-primary)" }}>
            Sai số tròn: {stats.avgErrorPct.toFixed(2)}%
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          <svg
            width="220"
            height="220"
            viewBox="0 0 220 220"
            className="shrink-0 rounded border"
            style={{ backgroundColor: "var(--bg-canvas)", borderColor: "var(--border-line)" }}
            aria-label={`Biểu đồ cần ${title}`}
          >
            {/* Vòng tròn lý tưởng */}
            <circle cx={cx} cy={cy} r={r} fill="none" stroke="#94a3b8" strokeDasharray="4 4" />
            <circle cx={cx} cy={cy} r={r * 0.1} fill="rgba(15,76,129,0.08)" stroke="#cbd5e1" />
            <line x1={cx - r - 8} y1={cy} x2={cx + r + 8} y2={cy} stroke="#cbd5e1" strokeWidth="1" />
            <line x1={cx} y1={cy - r - 8} x2={cx} y2={cy + r + 8} stroke="#cbd5e1" strokeWidth="1" />

            {/* Đường quét biên thực tế */}
            {stats.samplesCount > 4 && (
              <path
                d={`${sectorPath} Z`}
                fill="rgba(15, 76, 129, 0.14)"
                stroke="#0f4c81"
                strokeWidth="1.5"
              />
            )}

            {/* Vệt di chuyển */}
            {trail.length > 1 && (
              <polyline
                fill="none"
                stroke="#3b82f6"
                strokeWidth="1.5"
                strokeOpacity="0.45"
                points={trail.map((p) => `${cx + p.x * r},${cy + p.y * r}`).join(" ")}
              />
            )}

            {/* Tâm cần hiện tại */}
            <line x1={cx} y1={cy} x2={dotX} y2={dotY} stroke="#0f4c81" strokeWidth="2" />
            <circle cx={dotX} cy={dotY} r="6" fill="#0f4c81" />
          </svg>

          <div className="w-full space-y-2 text-xs font-mono">
            <div className="flex justify-between border-b pb-1" style={{ borderColor: "var(--border-line)" }}>
              <span style={{ color: "var(--text-muted)" }}>Trục X:</span>
              <span className="font-bold tabular-nums">{stats.x.toFixed(4)}</span>
            </div>
            <div className="flex justify-between border-b pb-1" style={{ borderColor: "var(--border-line)" }}>
              <span style={{ color: "var(--text-muted)" }}>Trục Y:</span>
              <span className="font-bold tabular-nums">{stats.y.toFixed(4)}</span>
            </div>
            <div className="flex justify-between border-b pb-1" style={{ borderColor: "var(--border-line)" }}>
              <span style={{ color: "var(--text-muted)" }}>Độ lệch tâm:</span>
              <span
                className="font-bold tabular-nums"
                style={{
                  color: Math.hypot(stats.x, stats.y) > 0.06 ? "var(--status-err)" : "var(--status-ok)",
                }}
              >
                {(Math.hypot(stats.x, stats.y) * 100).toFixed(1)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: "var(--text-muted)" }}>Mẫu góc tròn:</span>
              <span className="tabular-nums">
                {stats.samplesCount}/{SECTORS}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Thanh trạng thái kết nối & chọn tay cầm */}
      <div
        className="rounded-lg border p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{
                backgroundColor: snapshot ? "var(--status-ok)" : "var(--status-warn)",
              }}
            />
            <span className="font-bold text-sm">
              {snapshot
                ? `Đã nhận tay cầm: ${snapshot.id}`
                : "Chưa phát hiện tay cầm — hãy cắm dây hoặc bật 2.4GHz rồi bấm bất kỳ nút nào"}
            </span>
          </div>
          {connectedPads.length > 1 && (
            <div className="flex items-center gap-2 pt-1">
              <label htmlFor="pad-select" className="text-xs font-semibold">
                Chọn tay cầm đang cắm:
              </label>
              <select
                id="pad-select"
                value={selectedIndex}
                onChange={(e) => setSelectedIndex(Number(e.target.value))}
                className="rounded border px-2 py-1 text-xs"
                style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
              >
                {connectedPads.map((p) => (
                  <option key={p.index} value={p.index}>
                    #{p.index + 1}: {p.id}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            aria-label="Chọn kiểu ký hiệu nút tay cầm"
            value={layout}
            onChange={(e) => setLayout(e.target.value as LayoutStyle)}
            className="rounded-md border px-2.5 py-2 text-xs font-semibold"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
          >
            <option value="gamesir">Layout GameSir / PC</option>
            <option value="xbox">Layout Xbox Series</option>
            <option value="dualsense">Layout PlayStation DualSense</option>
          </select>

          <button
            type="button"
            onClick={resetCircularity}
            className="inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs font-semibold"
            style={{ borderColor: "var(--border-strong)" }}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Đặt lại vòng đo</span>
          </button>

          <button
            type="button"
            onClick={exportSnapshotPng}
            className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold text-white"
            style={{ backgroundColor: "var(--brand-primary)" }}
          >
            <Camera className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Lưu ảnh kết quả PNG</span>
          </button>
        </div>
      </div>

      {/* Bảng thông số thời gian thực */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div
          className="rounded-lg border p-3.5"
          style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
        >
          <div className="text-xs" style={{ color: "var(--text-soft)" }}>
            Tốc độ quét đo được
          </div>
          <div className="font-mono text-2xl font-bold tabular-nums mt-1">
            {pollingHz > 0 ? `${pollingHz} Hz` : "—"}
          </div>
          <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            Xoay nhanh cần để đo theo tần số quét màn hình
          </div>
        </div>

        <div
          className="rounded-lg border p-3.5"
          style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
        >
          <div className="text-xs" style={{ color: "var(--text-soft)" }}>
            Chu kỳ cập nhật TB
          </div>
          <div className="font-mono text-2xl font-bold tabular-nums mt-1">
            {avgIntervalMs > 0 ? `${avgIntervalMs.toFixed(2)} ms` : "—"}
          </div>
          <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            Số càng nhỏ phản hồi càng nhanh
          </div>
        </div>

        <div
          className="rounded-lg border p-3.5"
          style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
        >
          <div className="text-xs" style={{ color: "var(--text-soft)" }}>
            Lệch tâm lúc thả tay
          </div>
          <div
            className="font-mono text-2xl font-bold tabular-nums mt-1"
            style={{ color: maxDrift > 0.06 ? "var(--status-err)" : "var(--status-ok)" }}
          >
            {(maxDrift * 100).toFixed(1)}%
          </div>
          <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            {maxDrift > 0.06 ? "Có dấu hiệu trôi cần nhẹ" : "Đạt chuẩn ổn định"}
          </div>
        </div>

        <div
          className="rounded-lg border p-3.5"
          style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
        >
          <div className="text-xs" style={{ color: "var(--text-soft)" }}>
            Gợi ý Deadzone FC Online
          </div>
          <div className="font-mono text-2xl font-bold tabular-nums mt-1">
            {recommendedDeadzone}%
          </div>
          <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            Dựa trên độ rơ thực tế của hai cần
          </div>
        </div>
      </div>

      {/* Hai cần Analog & Độ tròn */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {renderStickVisualizer("Cần Trái (Left Stick)", leftStick)}
        {renderStickVisualizer("Cần Phải (Right Stick)", rightStick)}
      </div>

      {/* Cò Analog (LT/RT) + Toàn bộ nút bấm + Motor Rung */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div
          className="lg:col-span-8 rounded-lg border p-4 space-y-4"
          style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-sm">Trạng thái nút bấm &amp; Cò Analog</h2>
            <span className="text-xs font-mono" style={{ color: "var(--text-soft)" }}>
              Bấm từng nút trên tay cầm để kiểm tra độ nhạy
            </span>
          </div>

          {/* Cò LT / RT */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { idx: 6, name: labels[6] || "LT" },
              { idx: 7, name: labels[7] || "RT" },
            ].map(({ idx, name }) => {
              const val = snapshot?.buttons[idx]?.value ?? 0;
              return (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="font-bold">{name} (Cò tuyến tính)</span>
                    <span className="tabular-nums">{Math.round(val * 100)}%</span>
                  </div>
                  <div className="h-3 w-full rounded overflow-hidden border" style={{ borderColor: "var(--border-line)", backgroundColor: "var(--bg-canvas)" }}>
                    <div
                      className="h-full"
                      style={{
                        width: `${Math.round(val * 100)}%`,
                        backgroundColor: "var(--brand-primary)",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Ma trận 17 nút */}
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
            {labels.map((label, idx) => {
              const btn = snapshot?.buttons[idx];
              const pressed = Boolean(btn?.pressed);
              return (
                <div
                  key={label + idx}
                  className="rounded border px-2 py-2.5 text-center font-mono text-xs font-bold transition-colors"
                  style={{
                    backgroundColor: pressed ? "var(--brand-primary)" : "var(--bg-canvas)",
                    borderColor: pressed ? "var(--brand-primary)" : "var(--border-line)",
                    color: pressed ? "#ffffff" : "var(--text-main)",
                  }}
                >
                  {label}
                </div>
              );
            })}
          </div>
        </div>

        {/* Kiểm tra Rung & Chẩn đoán nâng cấp */}
        <div className="lg:col-span-4 space-y-4">
          <div
            className="rounded-lg border p-4 space-y-3"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
          >
            <h2 className="font-bold text-sm flex items-center gap-1.5">
              <Vibrate className="h-4 w-4" aria-hidden="true" />
              <span>Kiểm tra Motor Rung</span>
            </h2>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => triggerRumble(0.9, 0)}
                className="rounded border py-2 text-xs font-semibold"
                style={{ borderColor: "var(--border-strong)" }}
              >
                Rung mạnh
              </button>
              <button
                type="button"
                onClick={() => triggerRumble(0, 0.9)}
                className="rounded border py-2 text-xs font-semibold"
                style={{ borderColor: "var(--border-strong)" }}
              >
                Rung nhẹ
              </button>
              <button
                type="button"
                onClick={() => triggerRumble(0.8, 0.8)}
                className="rounded py-2 text-xs font-semibold text-white"
                style={{ backgroundColor: "var(--brand-primary)" }}
              >
                Rung kép
              </button>
            </div>
            {rumbleStatus && (
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                {rumbleStatus}
              </p>
            )}
          </div>

          {/* Gợi ý tự nhiên theo tình trạng tay cầm */}
          <div
            className="rounded-lg border p-4 space-y-3"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-strong)" }}
          >
            <h2 className="font-bold text-sm">
              {maxDrift > 0.06
                ? "Tay cầm có dấu hiệu trôi cần — Hướng xử lý"
                : "Tham khảo tay cầm 1000Hz / Cần TMR chống trôi"}
            </h2>
            <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
              Xem bài đo thực tế GameSir Cyclone 2 (TMR 1000Hz) đối chiếu với Xbox Series &amp;
              DualSense trong Tech Lab hoặc hướng dẫn xử lý stick drift trên Wiki.
            </p>
            <div className="flex flex-col gap-2">
              <Link
                href="/lab/so-sanh-tay-cam-da-fc-online-gamesir-cyclone-2-xbox-dualsense"
                className="rounded border px-3 py-2 text-xs font-semibold text-center"
                style={{ borderColor: "var(--border-strong)" }}
              >
                Đọc bài so sánh tay cầm đá FC Online
              </Link>
              <a
                href="https://binhbecay.com/san-deal"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded px-3 py-2 text-xs font-semibold text-white"
                style={{ backgroundColor: "var(--brand-primary)" }}
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Săn mã giảm giá Shopee</span>
              </a>
              <a
                href="https://hndshop.vn"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded border px-3 py-2 text-xs font-semibold"
                style={{ borderColor: "var(--border-strong)" }}
              >
                <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mua tay cầm chính hãng tại HND Shop</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
