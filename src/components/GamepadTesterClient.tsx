"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  Camera,
  ExternalLink,
  Play,
  RotateCcw,
  ShoppingBag,
  Square,
  Vibrate,
} from "lucide-react";

type LayoutStyle = "gamesir" | "xbox" | "dualsense";

interface StickStats {
  x: number;
  y: number;
  maxMag: number;
  avgErrorPct: number;
  samplesCount: number;
  sectors: number[];
  trail: { x: number; y: number }[];
}

interface ChatterEvent {
  buttonLabel: string;
  intervalMs: number;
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
    "A", "B", "X", "Y", "LB", "RB", "LT", "RT",
    "View", "Menu", "LS", "RS", "Lên", "Xuống", "Trái", "Phải", "Xbox",
  ],
  dualsense: [
    "✕", "○", "□", "△", "L1", "R1", "L2", "R2",
    "Create", "Options", "L3", "R3", "Lên", "Xuống", "Trái", "Phải", "PS",
  ],
  gamesir: [
    "A", "B", "X", "Y", "LB", "RB", "LT", "RT",
    "Select", "Start", "L3", "R3", "Lên", "Xuống", "Trái", "Phải", "Home",
  ],
};

interface LiveGamepadSnapshot {
  index: number;
  id: string;
  buttons: { pressed: boolean; value: number }[];
  axes: number[];
  hasRumble: boolean;
  isDemo?: boolean;
}

export function GamepadTesterClient() {
  const [layout, setLayout] = useState<LayoutStyle>("gamesir");
  const [connectedPads, setConnectedPads] = useState<{ index: number; id: string }[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [demoMode, setDemoMode] = useState(false);
  const [snapshot, setSnapshot] = useState<LiveGamepadSnapshot | null>(null);

  const [leftStick, setLeftStick] = useState<StickStats>(createEmptyStick);
  const [rightStick, setRightStick] = useState<StickStats>(createEmptyStick);
  const [pollingHz, setPollingHz] = useState<number>(0);
  const [avgIntervalMs, setAvgIntervalMs] = useState<number>(0);
  const [minIntervalMs, setMinIntervalMs] = useState<number>(0);
  const [maxIntervalMs, setMaxIntervalMs] = useState<number>(0);
  const [intervalHistory, setIntervalHistory] = useState<number[]>([]);
  const [chatterEvents, setChatterEvents] = useState<ChatterEvent[]>([]);
  const [totalButtonPresses, setTotalButtonPresses] = useState<number>(0);
  const [rumbleStatus, setRumbleStatus] = useState<string>("");

  const leftDataRef = useRef<StickStats>(createEmptyStick());
  const rightDataRef = useRef<StickStats>(createEmptyStick());
  const prevStateSignatureRef = useRef<string>("");
  const lastChangeTsRef = useRef<number>(0);
  const intervalsRef = useRef<number[]>([]);
  const leftTrailRef = useRef<{ x: number; y: number }[]>([]);
  const rightTrailRef = useRef<{ x: number; y: number }[]>([]);
  const prevPressedRef = useRef<boolean[]>([]);
  const lastPressTimeRef = useRef<Record<number, number>>({});
  const layoutRef = useRef<LayoutStyle>(layout);

  useEffect(() => {
    layoutRef.current = layout;
  }, [layout]);

  const resetMeasurements = useCallback(() => {
    leftDataRef.current = createEmptyStick();
    rightDataRef.current = createEmptyStick();
    leftTrailRef.current = [];
    rightTrailRef.current = [];
    intervalsRef.current = [];
    prevPressedRef.current = [];
    lastPressTimeRef.current = {};
    setLeftStick(createEmptyStick());
    setRightStick(createEmptyStick());
    setPollingHz(0);
    setAvgIntervalMs(0);
    setMinIntervalMs(0);
    setMaxIntervalMs(0);
    setIntervalHistory([]);
    setChatterEvents([]);
    setTotalButtonPresses(0);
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
    const onConnect = () => {
      setDemoMode(false);
      refreshPadList();
    };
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
        const angle = Math.atan2(y, x);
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

      if (mag > 0.12) {
        const last = trailRef.current[trailRef.current.length - 1];
        if (!last || Math.hypot(x - last.x, y - last.y) > 0.03) {
          trailRef.current.push({ x, y });
          if (trailRef.current.length > 320) trailRef.current.shift();
        }
      }
    };

    const tick = (now: number) => {
      let currentPad: LiveGamepadSnapshot | null = null;

      if (demoMode) {
        const t = now / 1000;
        const lx = Math.cos(t * 2.2) * (0.98 + Math.sin(t * 7) * 0.015);
        const ly = Math.sin(t * 2.2) * (0.98 + Math.cos(t * 5) * 0.015);
        const rx = Math.cos(-t * 1.6) * 0.85;
        const ry = Math.sin(-t * 1.6) * 0.85;
        const btnIndex = Math.floor(t * 3) % 4;
        const buttons = Array.from({ length: 17 }, (_, i) => {
          if (i === 6) return { pressed: Math.sin(t * 2) > 0.2, value: (Math.sin(t * 2) + 1) / 2 };
          if (i === 7) return { pressed: Math.cos(t * 2) > 0.2, value: (Math.cos(t * 2) + 1) / 2 };
          return { pressed: i === btnIndex, value: i === btnIndex ? 1 : 0 };
        });
        currentPad = {
          index: 0,
          id: "Chế độ mô phỏng: GameSir Cyclone 2 TMR (Demo)",
          axes: [lx, ly, rx, ry],
          buttons,
          hasRumble: false,
          isDemo: true,
        };
      } else if (typeof navigator !== "undefined" && navigator.getGamepads) {
        const pads = navigator.getGamepads();
        const pad = pads[selectedIndex] || Array.from(pads).find((p) => p && p.connected);
        if (pad && pad.connected) {
          currentPad = {
            index: pad.index,
            id: pad.id,
            axes: Array.from(pad.axes),
            buttons: pad.buttons.map((b) => ({ pressed: b.pressed, value: b.value })),
            hasRumble: Boolean(
              (pad as Gamepad & { vibrationActuator?: { playEffect?: unknown } }).vibrationActuator
                ?.playEffect
            ),
          };
        }
      }

      if (currentPad) {
        const { axes, buttons } = currentPad;
        const sig = `${axes.map((a) => a.toFixed(4)).join(",")}|${buttons
          .map((b) => `${b.pressed ? 1 : 0}:${b.value.toFixed(2)}`)
          .join(",")}`;

        if (sig !== prevStateSignatureRef.current) {
          if (lastChangeTsRef.current > 0) {
            const dt = now - lastChangeTsRef.current;
            if (dt >= 0.4 && dt <= 120) {
              intervalsRef.current.push(dt);
              if (intervalsRef.current.length > 60) intervalsRef.current.shift();
              const arr = intervalsRef.current;
              const avg = arr.reduce((s, v) => s + v, 0) / arr.length;
              setAvgIntervalMs(avg);
              setMinIntervalMs(Math.min(...arr));
              setMaxIntervalMs(Math.max(...arr));
              setPollingHz(Math.round(1000 / avg));
              setIntervalHistory([...arr]);
            }
          }
          lastChangeTsRef.current = now;
          prevStateSignatureRef.current = sig;
        }

        // Phát hiện lỗi bấm đúp (Switch Chatter < 35ms) trên thiết bị thật
        if (!currentPad.isDemo) {
          const currentLabels = BUTTON_LABELS[layoutRef.current];
          let pressedDelta = 0;
          const newChatters: ChatterEvent[] = [];
          buttons.forEach((b, idx) => {
            const wasPressed = prevPressedRef.current[idx] ?? false;
            if (b.pressed && !wasPressed) {
              pressedDelta += 1;
              const prevTs = lastPressTimeRef.current[idx];
              if (prevTs && now - prevTs < 35) {
                newChatters.push({
                  buttonLabel: currentLabels[idx] || `Nút ${idx}`,
                  intervalMs: Math.round(now - prevTs),
                });
              }
              lastPressTimeRef.current[idx] = now;
            }
            prevPressedRef.current[idx] = b.pressed;
          });
          if (pressedDelta > 0) setTotalButtonPresses((c) => c + pressedDelta);
          if (newChatters.length > 0) {
            setChatterEvents((prev) => [...newChatters, ...prev].slice(0, 6));
          }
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
        setSnapshot(currentPad);
      } else {
        setSnapshot(null);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [selectedIndex, demoMode]);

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
      setRumbleStatus("Cắm tay cầm thật qua USB/2.4GHz trên Chrome/Edge để kiểm tra motor rung.");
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
    canvas.width = 960;
    canvas.height = 520;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#0f4c81";
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);

    ctx.fillStyle = "#0f4c81";
    ctx.fillRect(14, 14, canvas.width - 28, 62);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("BÁO CÁO ĐO KIỂM TAY CẦM — binhbe.tech/tools/gamepad-tester", 36, 52);

    ctx.fillStyle = "#374151";
    ctx.font = "15px monospace";
    ctx.fillText(`Thiết bị: ${snapshot?.id || "Chưa kết nối"}`, 36, 108);
    ctx.fillText(
      `Tốc độ quét: ${pollingHz} Hz · Chu kỳ TB: ${avgIntervalMs.toFixed(2)} ms · Jitter: ${(maxIntervalMs - minIntervalMs).toFixed(2)} ms`,
      36,
      134
    );

    const drawMiniGauge = (cx: number, cy: number, title: string, st: StickStats) => {
      const r = 68;
      ctx.fillStyle = "#111827";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText(title, cx - 70, cy - r - 18);

      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      if (st.samplesCount > 4) {
        ctx.beginPath();
        st.sectors.forEach((mag, idx) => {
          const ang = -Math.PI + ((idx + 0.5) / SECTORS) * 2 * Math.PI;
          const px = cx + Math.cos(ang) * mag * r;
          const py = cy + Math.sin(ang) * mag * r;
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.closePath();
        ctx.fillStyle = "rgba(15, 76, 129, 0.16)";
        ctx.fill();
        ctx.strokeStyle = "#0f4c81";
        ctx.stroke();
      }

      ctx.fillStyle = "#111827";
      ctx.font = "14px monospace";
      ctx.fillText(`X/Y: ${st.x.toFixed(3)} / ${st.y.toFixed(3)}`, cx - 70, cy + r + 24);
      ctx.fillText(`Sai số tròn: ${st.avgErrorPct.toFixed(2)}%`, cx - 70, cy + r + 44);
    };

    drawMiniGauge(190, 265, "Cần Trái (Left Stick)", leftStick);
    drawMiniGauge(500, 265, "Cần Phải (Right Stick)", rightStick);

    const driftVal = Math.max(Math.hypot(leftStick.x, leftStick.y), Math.hypot(rightStick.x, rightStick.y));
    ctx.fillStyle = "#111827";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText("Tóm tắt chẩn đoán", 660, 180);
    ctx.font = "14px monospace";
    ctx.fillStyle = driftVal > 0.06 ? "#b91c1c" : "#15803d";
    ctx.fillText(`Lệch tâm: ${(driftVal * 100).toFixed(1)}%`, 660, 212);
    ctx.fillStyle = "#111827";
    ctx.fillText(`Deadzone gợi ý: ${Math.max(5, Math.min(25, Math.ceil(driftVal * 100) + 3))}%`, 660, 238);
    ctx.fillText(`Lỗi bấm đúp (<35ms): ${chatterEvents.length}`, 660, 264);

    ctx.fillStyle = "#6b7280";
    ctx.font = "13px sans-serif";
    ctx.fillText("Tạo trực tiếp tại https://binhbe.tech/tools/gamepad-tester", 36, 478);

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
  const jitterMs = Math.max(0, maxIntervalMs - minIntervalMs);

  const isPressed = (idx: number) => Boolean(snapshot?.buttons[idx]?.pressed);
  const btnVal = (idx: number) => snapshot?.buttons[idx]?.value ?? 0;

  // Tọa độ 2 cần thay đổi theo layout đối xứng (DualSense) vs bất đối xứng (Xbox/GameSir)
  const isSymmetric = layout === "dualsense";
  const lsCenter = isSymmetric ? { x: 185, y: 162 } : { x: 145, y: 112 };
  const dpadCenter = isSymmetric ? { x: 140, y: 110 } : { x: 185, y: 162 };
  const rsCenter = { x: 275, y: 162 };

  const renderStickVisualizer = (title: string, stats: StickStats) => {
    const cx = 105;
    const cy = 105;
    const r = 78;
    const dotX = cx + stats.x * r;
    const dotY = cy + stats.y * r;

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
          <span className="font-mono text-xs tabular-nums font-bold" style={{ color: "var(--brand-primary)" }}>
            Sai số tròn: {stats.avgErrorPct.toFixed(2)}%
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          <svg
            width="210"
            height="210"
            viewBox="0 0 210 210"
            className="shrink-0 rounded border"
            style={{ backgroundColor: "var(--bg-canvas)", borderColor: "var(--border-line)" }}
            aria-label={`Biểu đồ cần ${title}`}
          >
            <circle cx={cx} cy={cy} r={r} fill="none" stroke="#94a3b8" strokeDasharray="4 4" />
            <circle cx={cx} cy={cy} r={r * 0.1} fill="rgba(15,76,129,0.08)" stroke="#cbd5e1" />
            <line x1={cx - r - 8} y1={cy} x2={cx + r + 8} y2={cy} stroke="#cbd5e1" strokeWidth="1" />
            <line x1={cx} y1={cy - r - 8} x2={cx} y2={cy + r + 8} stroke="#cbd5e1" strokeWidth="1" />

            {stats.samplesCount > 4 && (
              <path d={`${sectorPath} Z`} fill="rgba(15, 76, 129, 0.14)" stroke="#0f4c81" strokeWidth="1.5" />
            )}

            {stats.trail.length > 1 && (
              <polyline
                fill="none"
                stroke="#3b82f6"
                strokeWidth="1.5"
                strokeOpacity="0.45"
                points={stats.trail.map((p) => `${cx + p.x * r},${cy + p.y * r}`).join(" ")}
              />
            )}

            <line x1={cx} y1={cy} x2={dotX} y2={dotY} stroke="#0f4c81" strokeWidth="2" />
            <circle cx={dotX} cy={dotY} r="5.5" fill="#0f4c81" />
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
              <span style={{ color: "var(--text-muted)" }}>Biên độ tối đa:</span>
              <span className="font-bold tabular-nums">{(stats.maxMag * 100).toFixed(1)}%</span>
            </div>
            <div className="flex justify-between border-b pb-1" style={{ borderColor: "var(--border-line)" }}>
              <span style={{ color: "var(--text-muted)" }}>Lệch tâm hiện tại:</span>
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
              <span style={{ color: "var(--text-muted)" }}>Vùng góc đã quét:</span>
              <span className="tabular-nums">
                {stats.samplesCount}/{SECTORS}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Biểu đồ sóng Polling Interval
  const wavePoints = intervalHistory
    .map((ms, idx) => {
      const x = (idx / Math.max(1, intervalHistory.length - 1)) * 300;
      const clamped = Math.min(25, Math.max(0.5, ms));
      const y = 66 - (clamped / 25) * 58;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <div className="space-y-6">
      {/* Thanh điều khiển thiết bị */}
      <div
        className="rounded-lg border p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full shrink-0"
              style={{
                backgroundColor: snapshot
                  ? snapshot.isDemo
                    ? "var(--brand-primary)"
                    : "var(--status-ok)"
                  : "var(--status-warn)",
              }}
            />
            <span className="font-bold text-sm">
              {snapshot
                ? snapshot.id
                : "Chưa phát hiện tay cầm — hãy cắm dây/2.4GHz và bấm 1 nút, hoặc bấm Mô phỏng để xem thử"}
            </span>
          </div>
          {connectedPads.length > 1 && !demoMode && (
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
          <button
            type="button"
            onClick={() => {
              resetMeasurements();
              setDemoMode((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs font-semibold"
            style={{
              backgroundColor: demoMode ? "var(--brand-tint)" : "var(--bg-surface)",
              borderColor: demoMode ? "var(--brand-primary)" : "var(--border-strong)",
              color: demoMode ? "var(--brand-primary)" : "var(--text-main)",
            }}
          >
            {demoMode ? <Square className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
            <span>{demoMode ? "Dừng mô phỏng" : "Chạy thử mô phỏng"}</span>
          </button>

          <select
            aria-label="Chọn kiểu bố cục tay cầm"
            value={layout}
            onChange={(e) => setLayout(e.target.value as LayoutStyle)}
            className="rounded-md border px-2.5 py-2 text-xs font-semibold"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
          >
            <option value="gamesir">Bố cục GameSir / PC</option>
            <option value="xbox">Bố cục Xbox Series</option>
            <option value="dualsense">Bố cục PS5 DualSense</option>
          </select>

          <button
            type="button"
            onClick={resetMeasurements}
            className="inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs font-semibold"
            style={{ borderColor: "var(--border-strong)" }}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Đặt lại phép đo</span>
          </button>

          <button
            type="button"
            onClick={exportSnapshotPng}
            className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold text-white"
            style={{ backgroundColor: "var(--brand-primary)" }}
          >
            <Camera className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Xuất ảnh báo cáo PNG</span>
          </button>
        </div>
      </div>

      {/* Sơ đồ thân tay cầm trực quan + Biểu đồ sóng Polling Rate */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div
          className="lg:col-span-7 rounded-lg border p-4 flex flex-col justify-between gap-3"
          style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-sm">
              Sơ đồ phản hồi trực quan ({layout === "dualsense" ? "PS5 DualSense" : layout === "xbox" ? "Xbox Series" : "GameSir / PC"})
            </h2>
            <span className="font-mono text-xs" style={{ color: "var(--text-soft)" }}>
              Số lần bấm đã ghi: {totalButtonPresses}
            </span>
          </div>

          <div className="flex justify-center py-1">
            <svg
              viewBox="0 0 460 250"
              className="w-full max-w-[460px] h-auto"
              aria-label="Sơ đồ trực quan nút bấm và cần analog tay cầm"
            >
              {/* Cò LT & RT */}
              <rect x="108" y="10" width="56" height="18" rx="4" fill="#e2e8f0" stroke="#94a3b8" />
              <rect x="108" y="10" width={56 * btnVal(6)} height="18" rx="4" fill="#0f4c81" />
              <text x="136" y="23" textAnchor="middle" fontSize="10" fontWeight="700" fill={btnVal(6) > 0.5 ? "#fff" : "#111827"}>
                {labels[6]} {Math.round(btnVal(6) * 100)}%
              </text>

              <rect x="296" y="10" width="56" height="18" rx="4" fill="#e2e8f0" stroke="#94a3b8" />
              <rect x="296" y="10" width={56 * btnVal(7)} height="18" rx="4" fill="#0f4c81" />
              <text x="324" y="23" textAnchor="middle" fontSize="10" fontWeight="700" fill={btnVal(7) > 0.5 ? "#fff" : "#111827"}>
                {labels[7]} {Math.round(btnVal(7) * 100)}%
              </text>

              {/* Vai LB & RB */}
              <rect x="96" y="34" width="76" height="16" rx="6" fill={isPressed(4) ? "#0f4c81" : "#f1f5f9"} stroke="#64748b" />
              <text x="134" y="46" textAnchor="middle" fontSize="10" fontWeight="700" fill={isPressed(4) ? "#fff" : "#1e293b"}>
                {labels[4]}
              </text>

              <rect x="288" y="34" width="76" height="16" rx="6" fill={isPressed(5) ? "#0f4c81" : "#f1f5f9"} stroke="#64748b" />
              <text x="326" y="46" textAnchor="middle" fontSize="10" fontWeight="700" fill={isPressed(5) ? "#fff" : "#1e293b"}>
                {labels[5]}
              </text>

              {/* Thân tay cầm */}
              <path
                d="M110 54 C80 56 58 84 52 130 C46 176 58 228 88 232 C110 234 128 202 152 192 L308 192 C332 202 350 234 372 232 C402 228 414 176 408 130 C402 84 380 56 350 54 Z"
                fill="var(--bg-canvas)"
                stroke="#64748b"
                strokeWidth="2.5"
              />

              {/* Select / Home / Start */}
              <rect x="188" y="88" width="22" height="10" rx="4" fill={isPressed(8) ? "#0f4c81" : "#cbd5e1"} />
              <circle cx="230" cy="93" r="10" fill={isPressed(16) ? "#0f4c81" : "#e2e8f0"} stroke="#64748b" />
              <rect x="250" y="88" width="22" height="10" rx="4" fill={isPressed(9) ? "#0f4c81" : "#cbd5e1"} />

              {/* D-Pad */}
              <g transform={`translate(${dpadCenter.x}, ${dpadCenter.y})`}>
                <rect x="-8" y="-24" width="16" height="16" rx="2" fill={isPressed(12) ? "#0f4c81" : "#e2e8f0"} stroke="#64748b" />
                <rect x="-8" y="8" width="16" height="16" rx="2" fill={isPressed(13) ? "#0f4c81" : "#e2e8f0"} stroke="#64748b" />
                <rect x="-24" y="-8" width="16" height="16" rx="2" fill={isPressed(14) ? "#0f4c81" : "#e2e8f0"} stroke="#64748b" />
                <rect x="8" y="-8" width="16" height="16" rx="2" fill={isPressed(15) ? "#0f4c81" : "#e2e8f0"} stroke="#64748b" />
                <rect x="-8" y="-8" width="16" height="16" fill="#cbd5e1" />
              </g>

              {/* Cần trái LS */}
              <circle cx={lsCenter.x} cy={lsCenter.y} r="24" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
              <circle
                cx={lsCenter.x + leftStick.x * 14}
                cy={lsCenter.y + leftStick.y * 14}
                r="13"
                fill={isPressed(10) ? "#b91c1c" : "#0f4c81"}
              />

              {/* Cần phải RS */}
              <circle cx={rsCenter.x} cy={rsCenter.y} r="24" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
              <circle
                cx={rsCenter.x + rightStick.x * 14}
                cy={rsCenter.y + rightStick.y * 14}
                r="13"
                fill={isPressed(11) ? "#b91c1c" : "#0f4c81"}
              />

              {/* 4 Nút mặt ABXY / PS */}
              {[
                { idx: 3, x: 320, y: 86 },
                { idx: 1, x: 344, y: 110 },
                { idx: 0, x: 320, y: 134 },
                { idx: 2, x: 296, y: 110 },
              ].map((b) => (
                <g key={b.idx}>
                  <circle
                    cx={b.x}
                    cy={b.y}
                    r="12"
                    fill={isPressed(b.idx) ? "#0f4c81" : "#ffffff"}
                    stroke="#475569"
                    strokeWidth="1.5"
                  />
                  <text
                    x={b.x}
                    y={b.y + 4}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill={isPressed(b.idx) ? "#ffffff" : "#111827"}
                  >
                    {labels[b.idx]}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* Biểu đồ sóng Polling Rate & Phát hiện lỗi Double-Click */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div
            className="rounded-lg border p-4 space-y-3"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-sm flex items-center gap-1.5">
                <Activity className="h-4 w-4" style={{ color: "var(--brand-primary)" }} aria-hidden="true" />
                <span>Biểu đồ nhịp quét tín hiệu (Polling)</span>
              </h2>
              <span className="font-mono text-sm font-bold tabular-nums" style={{ color: "var(--brand-primary)" }}>
                {pollingHz > 0 ? `${pollingHz} Hz` : "Chờ tín hiệu"}
              </span>
            </div>

            <svg
              viewBox="0 0 300 72"
              className="w-full h-20 rounded border"
              style={{ backgroundColor: "var(--bg-canvas)", borderColor: "var(--border-line)" }}
              aria-label="Biểu đồ dao động chu kỳ quét tín hiệu tay cầm"
            >
              <line x1="0" y1="36" x2="300" y2="36" stroke="#cbd5e1" strokeDasharray="3 3" />
              {intervalHistory.length > 1 && (
                <polyline fill="none" stroke="#0f4c81" strokeWidth="2" points={wavePoints} />
              )}
            </svg>

            <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono">
              <div className="rounded border p-2" style={{ borderColor: "var(--border-line)", backgroundColor: "var(--bg-canvas)" }}>
                <div style={{ color: "var(--text-soft)" }}>TB</div>
                <div className="font-bold tabular-nums">{avgIntervalMs > 0 ? `${avgIntervalMs.toFixed(1)}ms` : "—"}</div>
              </div>
              <div className="rounded border p-2" style={{ borderColor: "var(--border-line)", backgroundColor: "var(--bg-canvas)" }}>
                <div style={{ color: "var(--text-soft)" }}>Nhỏ nhất</div>
                <div className="font-bold tabular-nums">{minIntervalMs > 0 ? `${minIntervalMs.toFixed(1)}ms` : "—"}</div>
              </div>
              <div className="rounded border p-2" style={{ borderColor: "var(--border-line)", backgroundColor: "var(--bg-canvas)" }}>
                <div style={{ color: "var(--text-soft)" }}>Dao động</div>
                <div className="font-bold tabular-nums">{jitterMs > 0 ? `${jitterMs.toFixed(1)}ms` : "—"}</div>
              </div>
            </div>
            <p className="text-[11px]" style={{ color: "var(--text-soft)" }}>
              Lưu ý: Trên trình duyệt, tốc độ đọc bị giới hạn theo tần số quét màn hình (60Hz / 144Hz / 240Hz). Xoay nhanh liên tục để đọc mức đỉnh.
            </p>
          </div>

          <div
            className="rounded-lg border p-4 space-y-2.5 flex-1"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-sm flex items-center gap-1.5">
                <AlertTriangle
                  className="h-4 w-4"
                  style={{ color: chatterEvents.length > 0 ? "var(--status-err)" : "var(--status-ok)" }}
                  aria-hidden="true"
                />
                <span>Kiểm tra lỗi kẹt / Bấm đúp (&lt;35ms)</span>
              </h2>
              <span className="font-mono text-xs font-bold tabular-nums">
                {chatterEvents.length} lỗi
              </span>
            </div>

            {chatterEvents.length === 0 ? (
              <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                Chưa phát hiện hiện tượng switch tự nhảy đúp (double-click chatter). Hãy bấm lặp lại nút{" "}
                <strong>{labels[0]}, {labels[1]}, {labels[4]}, {labels[5]}</strong> 10–15 lần để kiểm tra.
              </p>
            ) : (
              <ul className="space-y-1 text-xs font-mono" style={{ color: "var(--status-err)" }}>
                {chatterEvents.map((ev, i) => (
                  <li key={i}>
                    Cảnh báo nút [{ev.buttonLabel}] nhảy đúp cách nhau {ev.intervalMs}ms!
                  </li>
                ))}
              </ul>
            )}

            <div className="pt-2 border-t flex items-center justify-between text-xs" style={{ borderColor: "var(--border-line)" }}>
              <span style={{ color: "var(--text-muted)" }}>Deadzone FC Online gợi ý:</span>
              <span className="font-mono font-bold tabular-nums">{recommendedDeadzone}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Hai biểu đồ tròn Analog */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {renderStickVisualizer("Cần Trái (Left Stick)", leftStick)}
        {renderStickVisualizer("Cần Phải (Right Stick)", rightStick)}
      </div>

      {/* Ma trận 17 nút + Rung + Khuyến nghị */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div
          className="lg:col-span-8 rounded-lg border p-4 space-y-3"
          style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
        >
          <h2 className="font-bold text-sm">Bảng kiểm tra đầy đủ 17 nút bấm chuẩn</h2>
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
            {labels.map((label, idx) => {
              const pressed = isPressed(idx);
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
              <button type="button" onClick={() => triggerRumble(0.9, 0)} className="rounded border py-2 text-xs font-semibold" style={{ borderColor: "var(--border-strong)" }}>
                Rung mạnh
              </button>
              <button type="button" onClick={() => triggerRumble(0, 0.9)} className="rounded border py-2 text-xs font-semibold" style={{ borderColor: "var(--border-strong)" }}>
                Rung nhẹ
              </button>
              <button type="button" onClick={() => triggerRumble(0.8, 0.8)} className="rounded py-2 text-xs font-semibold text-white" style={{ backgroundColor: "var(--brand-primary)" }}>
                Rung kép
              </button>
            </div>
            {rumbleStatus && (
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                {rumbleStatus}
              </p>
            )}
          </div>

          <div
            className="rounded-lg border p-4 space-y-2.5"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-strong)" }}
          >
            <h2 className="font-bold text-sm">
              {maxDrift > 0.06
                ? "Phát hiện lệch tâm — Nên xử lý hoặc nâng cấp"
                : "Đối chiếu tay cầm 1000Hz / Cần TMR chống trôi"}
            </h2>
            <div className="flex flex-col gap-2">
              <Link
                href="/lab/so-sanh-tay-cam-da-fc-online-gamesir-cyclone-2-xbox-dualsense"
                className="rounded border px-3 py-2 text-xs font-semibold text-center"
                style={{ borderColor: "var(--border-strong)" }}
              >
                Xem bài so sánh GameSir vs Xbox vs DualSense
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
                <span>Mua chính hãng tại HND Shop</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
