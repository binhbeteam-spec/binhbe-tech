"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Camera, Check, Copy, ExternalLink, ShoppingBag } from "lucide-react";

type UseCase = "fco_stream" | "dual_pc" | "capcut_ai" | "aaa_2k";
type BudgetTier = "15" | "25" | "35" | "50";

interface BuildSpec {
  name: string;
  estPrice: string;
  cpu: string;
  mainboard: string;
  ram: string;
  gpu: string;
  ssd: string;
  psu: string;
  wattage: string;
  summary: string;
  labSlug?: string;
}

const BUILDS: Record<UseCase, Record<BudgetTier, BuildSpec[]>> = {
  fco_stream: {
    "15": [
      {
        name: "Cấu hình FCO + Live 1080p60 tiết kiệm",
        estPrice: "14.800.000₫ – 15.900.000₫",
        cpu: "Intel Core i5-12400F (6 nhân 12 luồng)",
        mainboard: "B760M DDR4 (2 khe M.2 NVMe)",
        ram: "16GB DDR4 3200MHz (2×8GB Dual Channel)",
        gpu: "NVIDIA RTX 3060 12GB (NVENC ổn định)",
        ssd: "1TB NVMe PCIe 4.0",
        psu: "650W 80 Plus Bronze chuẩn nguồn thực",
        wattage: "~310W khi vừa đá game vừa stream",
        summary: "Chạy FC Online max setting 144fps+ đồng thời stream 1080p60 mượt mà qua NVENC không tụt FPS.",
      },
    ],
    "25": [
      {
        name: "Cấu hình FCO + Stream AV1 (RTX 4060)",
        estPrice: "23.500.000₫ – 25.500.000₫",
        cpu: "Intel Core i5-14400F hoặc AMD Ryzen 5 7500F",
        mainboard: "B760M DDR5 / B650M DDR5",
        ram: "32GB DDR5 5600/6000MHz (2×16GB)",
        gpu: "NVIDIA RTX 4060 8GB (NVENC Gen 8 hỗ trợ AV1)",
        ssd: "1TB Kingston KC3000 + 1TB SSD phụ lưu VOD",
        psu: "650W – 750W 80 Plus Bronze/Gold",
        wattage: "~290W toàn hệ thống",
        summary: "Dư sức chạy song song FC Online, OBS AV1 1440p60, đọc chat & bộ lọc tiếng ồn mic cùng lúc.",
        labSlug: "stream-1-pc-hay-dual-pc-intel-arc-a380-vs-rtx-4060",
      },
    ],
    "35": [
      {
        name: "Cấu hình 1 PC Đa nhiệm (Chơi + Live + Cắt Shorts)",
        estPrice: "34.000.000₫ – 36.500.000₫",
        cpu: "Intel Core i5-14600K hoặc Ryzen 7 7700",
        mainboard: "B760M Pro / B650M Mortar tản VRM tốt",
        ram: "32GB DDR5 6000MHz (2×16GB)",
        gpu: "NVIDIA RTX 4070 Super 12GB (Dual NVENC / AV1)",
        ssd: "1TB Samsung 990 Pro (Win) + 2TB Kingston KC3000 (Cache & Video)",
        psu: "750W 80 Plus Gold chuẩn ATX 3.0",
        wattage: "~390W tải nặng",
        summary: "Không nghẽn cổ chai ở màn 2K 165Hz+, render nhanh CapCut/Premiere ngay sau khi tắt live.",
        labSlug: "ssd-nvme-pcie-4-cho-gaming-va-dung-video-capcut",
      },
    ],
    "50": [
      {
        name: "Workstation Gaming & Broadcast cao cấp",
        estPrice: "49.000.000₫ – 56.000.000₫",
        cpu: "AMD Ryzen 7 9800X3D hoặc Intel Core Ultra 7 265K",
        mainboard: "X870 / Z890 PCIe 5.0",
        ram: "64GB DDR5 6000MHz (2×32GB)",
        gpu: "NVIDIA RTX 4070 Ti Super / RTX 5070 Ti 16GB",
        ssd: "2TB Samsung 990 Pro + 2TB WD Black SN850X",
        psu: "850W 80 Plus Gold ATX 3.1",
        wattage: "~460W tải nặng",
        summary: "Phù hợp vừa chơi game AAA/FCO max cấu hình, chạy AI cục bộ và livestream 1440p/4K AV1.",
      },
    ],
  },
  dual_pc: {
    "15": [
      {
        name: "Máy Stream phụ chuyên dụng (Intel Arc A380)",
        estPrice: "13.500.000₫ – 15.500.000₫",
        cpu: "Intel Core i3-12100F hoặc i5-12400F",
        mainboard: "H610M / B760M (Bắt buộc bật Resizable BAR trong BIOS)",
        ram: "16GB DDR4 3200MHz",
        gpu: "Intel Arc A380 6GB (QuickSync AV1 75W)",
        ssd: "1TB NVMe PCIe 4.0 lưu bản ghi OBS",
        psu: "500W Bronze + Elgato 4K S gắn ngoài",
        wattage: "~140W cực tiết kiệm điện",
        summary: "Gánh toàn bộ OBS, overlay, bot chat giúp máy chính giữ trọn vẹn 100% FPS.",
        labSlug: "danh-gia-elgato-4k-s-cho-creator-viet",
      },
    ],
    "25": [
      {
        name: "Máy Stream phụ RTX 4060 + Elgato 4K S",
        estPrice: "22.500.000₫ – 25.000.000₫",
        cpu: "Intel Core i5-13400 / 14400",
        mainboard: "B760M nhiều cổng USB 3.2 Gen 1/2",
        ram: "32GB DDR5",
        gpu: "NVIDIA RTX 4060 8GB (NVENC AV1 + NVIDIA Broadcast)",
        ssd: "2TB Kingston KC3000 lưu toàn bộ VOD chất lượng cao",
        psu: "650W Bronze + Elgato 4K S",
        wattage: "~210W",
        summary: "Cắm phát chạy ngay độ ổn định cực cao cho các buổi live kéo dài 6–8 tiếng.",
        labSlug: "danh-gia-elgato-4k-s-cho-creator-viet",
      },
    ],
    "35": [
      {
        name: "Combo Dual PC cân bằng (Máy phụ + Nâng cấp Audio)",
        estPrice: "33.000.000₫ – 35.500.000₫",
        cpu: "Intel Core i5-14600K",
        mainboard: "B760M có LAN 2.5Gbps + USB-C 10Gbps",
        ram: "32GB DDR5",
        gpu: "NVIDIA RTX 4060 Ti 8GB",
        ssd: "2TB Samsung 990 Pro",
        psu: "650W Gold + Elgato 4K S + Maonocaster E2 Gen 2",
        wattage: "~250W",
        summary: "Đồng bộ cả hình ảnh qua Elgato 4K S lẫn âm thanh tách luồng qua bàn trộn XLR.",
      },
    ],
    "50": [
      {
        name: "Trạm phát sóng Dual PC + Lưu trữ 4TB",
        estPrice: "48.000.000₫ – 52.000.000₫",
        cpu: "Intel Core i7-14700",
        mainboard: "Z790 LAN 2.5Gbps",
        ram: "64GB DDR5",
        gpu: "NVIDIA RTX 4070 Super 12GB",
        ssd: "4TB WD Black SN850X",
        psu: "750W Gold + Elgato 4K S + UPS chống mất điện",
        wattage: "~330W",
        summary: "Dành cho studio hoặc giải đấu cộng đồng yêu cầu ghi hình đồng thời 4K60 và phát đa nền tảng.",
      },
    ],
  },
  capcut_ai: {
    "15": [
      {
        name: "Máy dựng Shorts / CapCut PC phổ thông",
        estPrice: "14.500.000₫ – 15.800.000₫",
        cpu: "Intel Core i5-13400 (có iGPU QuickSync giải mã video)",
        mainboard: "B760M DDR4",
        ram: "32GB DDR4 3200MHz (2×16GB)",
        gpu: "RTX 3050 8GB hoặc RTX 3060 12GB",
        ssd: "1TB NVMe PCIe 4.0 có DRAM",
        psu: "550W Bronze",
        wattage: "~240W",
        summary: "Ưu tiên 32GB RAM và iGPU Intel QuickSync để kéo timeline CapCut mượt không cần proxy.",
      },
    ],
    "25": [
      {
        name: "Máy dựng video 4K & Xử lý AI vừa phải",
        estPrice: "24.500.000₫ – 26.000.000₫",
        cpu: "Intel Core i5-14600K (có QuickSync)",
        mainboard: "B760M DDR5",
        ram: "32GB DDR5",
        gpu: "NVIDIA RTX 4060 Ti 16GB hoặc RTX 3060 12GB",
        ssd: "1TB hệ thống + 2TB Kingston KC3000 làm ổ Cache",
        psu: "650W Gold",
        wattage: "~320W",
        summary: "Dung lượng VRAM 12-16GB và 2TB SSD TBW cao giúp render hàng loạt clip Shorts nhanh.",
      },
    ],
    "35": [
      {
        name: "Workstation Dựng phim 4K + AI Media cục bộ",
        estPrice: "34.500.000₫ – 36.500.000₫",
        cpu: "Intel Core i7-14700 (20 nhân)",
        mainboard: "B760M / Z790 VRM khỏe",
        ram: "64GB DDR5",
        gpu: "NVIDIA RTX 4070 Super 12GB",
        ssd: "1TB Samsung 990 Pro + 2TB Kingston KC3000",
        psu: "750W Gold",
        wattage: "~410W",
        summary: "Cân tốt Premiere Pro, After Effects nhiều lớp hiệu ứng và các mô hình AI tạo ảnh/TTS cục bộ.",
      },
    ],
    "50": [
      {
        name: "Studio Edit & Chạy Local LLM / Video AI",
        estPrice: "50.000.000₫ – 58.000.000₫",
        cpu: "Intel Core Ultra 7 265K hoặc Ryzen 9 9900X",
        mainboard: "Z890 / X870",
        ram: "64GB DDR5",
        gpu: "NVIDIA RTX 4070 Ti Super / RTX 5070 Ti 16GB",
        ssd: "2TB Samsung 990 Pro + 4TB SN850X",
        psu: "850W Gold ATX 3.1",
        wattage: "~480W",
        summary: "16GB VRAM chuẩn bị sẵn sàng cho các tác vụ dựng 4K nặng và xử lý AI nội bộ.",
      },
    ],
  },
  aaa_2k: {
    "15": [
      {
        name: "PC Gaming 1080p High / Esports FPS cao",
        estPrice: "14.500.000₫ – 15.500.000₫",
        cpu: "Intel Core i5-12400F",
        mainboard: "H610M / B760M",
        ram: "16GB DDR4 3200MHz",
        gpu: "AMD RX 6600 8GB hoặc RTX 3060 12GB",
        ssd: "1TB NVMe PCIe 4.0",
        psu: "600W Bronze",
        wattage: "~280W",
        summary: "Chơi mượt FC Online, Valorant, CS2 và các game AAA ở thiết lập High 1080p.",
      },
    ],
    "25": [
      {
        name: "PC Gaming 2K QHD tiêu chuẩn",
        estPrice: "24.000.000₫ – 25.800.000₫",
        cpu: "AMD Ryzen 5 7500F",
        mainboard: "B650M DDR5",
        ram: "32GB DDR5 6000MHz",
        gpu: "RTX 4060 Ti 8GB hoặc RX 7700 XT 12GB",
        ssd: "1TB Kingston KC3000",
        psu: "650W Bronze/Gold",
        wattage: "~350W",
        summary: "Nền tảng AM5 dễ nâng cấp CPU về sau, chiến tốt game AAA ở màn hình 2K.",
      },
    ],
    "35": [
      {
        name: "PC Gaming 2K High-Refresh Rate",
        estPrice: "34.000.000₫ – 36.000.000₫",
        cpu: "AMD Ryzen 5 7600X / Ryzen 7 7700",
        mainboard: "B650M DDR5",
        ram: "32GB DDR5 6000MHz",
        gpu: "NVIDIA RTX 4070 Super 12GB",
        ssd: "2TB WD Black SN850X",
        psu: "750W Gold",
        wattage: "~380W",
        summary: "Đạt 100+ FPS ở độ phân giải 2K nhờ DLSS 3 Frame Generation.",
      },
    ],
    "50": [
      {
        name: "PC Gaming 2K Max / 4K mượt mà",
        estPrice: "51.000.000₫ – 56.000.000₫",
        cpu: "AMD Ryzen 7 9800X3D",
        mainboard: "B650E / X870",
        ram: "32GB – 64GB DDR5 6000MHz CL30",
        gpu: "NVIDIA RTX 4070 Ti Super / RTX 5070 Ti 16GB",
        ssd: "2TB Samsung 990 Pro",
        psu: "850W Gold ATX 3.1",
        wattage: "~440W",
        summary: "CPU 3D V-Cache tối ưu khung hình thấp nhất (1% Low) cực tốt cho cả game nặng lẫn Esports.",
      },
    ],
  },
};

// Danh mục linh kiện cho chế độ Tự tùy biến
const CPUS = [
  { id: "12400f", name: "Intel Core i5-12400F + Main B760M", price: 5400000, watt: 90, score: 62 },
  { id: "7500f", name: "AMD Ryzen 5 7500F + Main B650M DDR5", price: 7600000, watt: 85, score: 78 },
  { id: "14600k", name: "Intel Core i5-14600K + Main B760M Pro (QuickSync)", price: 10800000, watt: 165, score: 89 },
  { id: "14700", name: "Intel Core i7-14700 + Main Z790", price: 14900000, watt: 200, score: 95 },
  { id: "9800x3d", name: "AMD Ryzen 7 9800X3D + Main B650E/X870", price: 18500000, watt: 120, score: 100 },
];

const GPUS = [
  { id: "a380", name: "Intel Arc A380 6GB (Chuyên Stream AV1)", price: 3200000, watt: 75, score: 42 },
  { id: "3060", name: "NVIDIA RTX 3060 12GB (NVENC ổn định)", price: 6900000, watt: 170, score: 66 },
  { id: "4060", name: "NVIDIA RTX 4060 8GB (NVENC Gen 8 AV1)", price: 7900000, watt: 115, score: 75 },
  { id: "4070s", name: "NVIDIA RTX 4070 Super 12GB (Dual NVENC AV1)", price: 16900000, watt: 220, score: 92 },
  { id: "5070ti", name: "NVIDIA RTX 5070 Ti 16GB (Broadcast & AI 16GB)", price: 24500000, watt: 300, score: 100 },
];

const RAMS = [
  { id: "16g", name: "16GB DDR4/DDR5 (2×8GB)", price: 1250000, watt: 10 },
  { id: "32g", name: "32GB DDR5 6000MHz (2×16GB — Khuyến nghị)", price: 2950000, watt: 14 },
  { id: "64g", name: "64GB DDR5 6000MHz (2×32GB — Dựng 4K/AI)", price: 5900000, watt: 18 },
];

const SSDS = [
  { id: "1tb", name: "1TB NVMe PCIe 4.0 (Kingston KC3000)", price: 2250000, watt: 8 },
  { id: "2tb", name: "2TB NVMe PCIe 4.0 DRAM (KC3000 / SN850X)", price: 4100000, watt: 10 },
  { id: "1+2tb", name: "1TB Samsung 990 Pro + 2TB KC3000 (Tách ổ Cache)", price: 6800000, watt: 16 },
];

const PSUS = [
  { id: "550", name: "550W 80 Plus Bronze + Vỏ Case & Tản khí", price: 2600000, maxWatt: 550 },
  { id: "650", name: "650W 80 Plus Bronze + Vỏ Case & Tản khí", price: 3100000, maxWatt: 650 },
  { id: "750", name: "750W 80 Plus Gold ATX 3.0 + Case & Tản tháp", price: 4400000, maxWatt: 750 },
  { id: "850", name: "850W 80 Plus Gold ATX 3.1 + Case & Tản nước AIO", price: 5900000, maxWatt: 850 },
];

function fmtVnd(val: number): string {
  return `${val.toLocaleString("vi-VN")}₫`;
}

export function PcBuilderClient() {
  const [mode, setMode] = useState<"preset" | "custom">("preset");
  const [useCase, setUseCase] = useState<UseCase>("fco_stream");
  const [budget, setBudget] = useState<BudgetTier>("25");

  // Trạng thái Tự tùy biến
  const [cpuId, setCpuId] = useState("7500f");
  const [gpuId, setGpuId] = useState("4060");
  const [ramId, setRamId] = useState("32g");
  const [ssdId, setSsdId] = useState("2tb");
  const [psuId, setPsuId] = useState("650");
  const [copied, setCopied] = useState(false);

  const specs = useMemo(() => BUILDS[useCase][budget], [useCase, budget]);

  const customCalc = useMemo(() => {
    const cpu = CPUS.find((c) => c.id === cpuId) || CPUS[1];
    const gpu = GPUS.find((g) => g.id === gpuId) || GPUS[2];
    const ram = RAMS.find((r) => r.id === ramId) || RAMS[1];
    const ssd = SSDS.find((s) => s.id === ssdId) || SSDS[1];
    const psu = PSUS.find((p) => p.id === psuId) || PSUS[1];

    const totalVnd = cpu.price + gpu.price + ram.price + ssd.price + psu.price;
    const estWatt = cpu.watt + gpu.watt + ram.watt + ssd.watt + 45; // +45W main + quạt + phụ kiện USB
    const recommendedPsuWatt = Math.ceil((estWatt * 1.4) / 50) * 50;
    const psuUsagePct = Math.min(100, Math.round((estWatt / psu.maxWatt) * 100));
    const psuStatus =
      psu.maxWatt < recommendedPsuWatt
        ? { text: `Thiếu công suất dự phòng — nên chọn nguồn từ ${recommendedPsuWatt}W`, color: "var(--status-err)" }
        : psuUsagePct > 70
          ? { text: "Đủ chạy nhưng hơi sát tải đỉnh", color: "var(--status-warn)" }
          : { text: "Công suất nguồn dư dả, chạy êm và mát", color: "var(--status-ok)" };

    const diff = cpu.score - gpu.score;
    const balanceNote =
      Math.abs(diff) <= 18
        ? { text: "Cân bằng tốt giữa CPU và VGA (không nghẽn cổ chai)", color: "var(--status-ok)" }
        : diff > 18
          ? { text: "CPU mạnh hơn VGA khá nhiều (hợp máy chuyên dựng video / stream phụ, chưa tối ưu game AAA)", color: "var(--status-warn)" }
          : { text: "VGA mạnh hơn CPU — nên nâng cấp CPU để giữ 1% Low FPS mượt khi vừa đá game vừa live", color: "var(--status-warn)" };

    return { cpu, gpu, ram, ssd, psu, totalVnd, estWatt, recommendedPsuWatt, psuUsagePct, psuStatus, balanceNote };
  }, [cpuId, gpuId, ramId, ssdId, psuId]);

  const copyCustomQuote = async () => {
    const text = [
      `=== BÁO GIÁ CẤU HÌNH PC (binhbe.tech/tools/pc-builder) ===`,
      `- CPU & Main: ${customCalc.cpu.name} (${fmtVnd(customCalc.cpu.price)})`,
      `- Card đồ họa: ${customCalc.gpu.name} (${fmtVnd(customCalc.gpu.price)})`,
      `- RAM: ${customCalc.ram.name} (${fmtVnd(customCalc.ram.price)})`,
      `- SSD NVMe: ${customCalc.ssd.name} (${fmtVnd(customCalc.ssd.price)})`,
      `- Nguồn & Vỏ: ${customCalc.psu.name} (${fmtVnd(customCalc.psu.price)})`,
      `=> Tổng ước tính: ${fmtVnd(customCalc.totalVnd)}`,
      `=> Công suất dự kiến: ~${customCalc.estWatt}W (Nguồn chọn: ${customCalc.psu.maxWatt}W)`,
      `Tư vấn lắp ráp chính hãng tại: https://hndshop.vn`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Bỏ qua
    }
  };

  const exportQuotePng = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 460;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#0f4c81";
    ctx.lineWidth = 4;
    ctx.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);
    ctx.fillStyle = "#0f4c81";
    ctx.fillRect(12, 12, canvas.width - 24, 58);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("DỰ TOÁN CẤU HÌNH PC — binhbe.tech × HND Shop", 32, 48);

    const rows = [
      ["CPU & Mainboard", customCalc.cpu.name, fmtVnd(customCalc.cpu.price)],
      ["Card đồ họa (VGA)", customCalc.gpu.name, fmtVnd(customCalc.gpu.price)],
      ["Bộ nhớ RAM", customCalc.ram.name, fmtVnd(customCalc.ram.price)],
      ["Ổ cứng SSD NVMe", customCalc.ssd.name, fmtVnd(customCalc.ssd.price)],
      ["Nguồn, Case & Tản", customCalc.psu.name, fmtVnd(customCalc.psu.price)],
    ];

    rows.forEach((r, idx) => {
      const y = 115 + idx * 44;
      ctx.fillStyle = "#4b5563";
      ctx.font = "bold 14px sans-serif";
      ctx.fillText(r[0], 32, y);
      ctx.fillStyle = "#111827";
      ctx.font = "14px sans-serif";
      ctx.fillText(r[1], 210, y);
      ctx.font = "bold 14px monospace";
      ctx.fillText(r[2], 740, y);
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(32, y + 14);
      ctx.lineTo(868, y + 14);
      ctx.stroke();
    });

    ctx.fillStyle = "#0f4c81";
    ctx.font = "bold 20px monospace";
    ctx.fillText(`TỔNG ƯỚC TÍNH: ${fmtVnd(customCalc.totalVnd)}`, 32, 365);
    ctx.fillStyle = "#374151";
    ctx.font = "14px sans-serif";
    ctx.fillText(`Công suất tải dự kiến: ~${customCalc.estWatt}W · ${customCalc.balanceNote.text}`, 32, 398);
    ctx.fillStyle = "#6b7280";
    ctx.font = "12px sans-serif";
    ctx.fillText("Tạo tại https://binhbe.tech/tools/pc-builder · Tư vấn lắp máy: https://hndshop.vn", 32, 432);

    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = "cau-hinh-pc-binhbe-tech.png";
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <div className="space-y-6">
      {/* Chọn chế độ */}
      <div className="flex flex-wrap gap-2 border-b pb-3" style={{ borderColor: "var(--border-line)" }}>
        <button
          type="button"
          onClick={() => setMode("preset")}
          className="rounded-md border px-4 py-2 text-sm font-semibold transition-colors"
          style={{
            backgroundColor: mode === "preset" ? "var(--brand-primary)" : "var(--bg-surface)",
            borderColor: mode === "preset" ? "var(--brand-primary)" : "var(--border-line)",
            color: mode === "preset" ? "#ffffff" : "var(--text-main)",
          }}
        >
          Cấu hình gợi ý theo ngân sách
        </button>
        <button
          type="button"
          onClick={() => setMode("custom")}
          className="rounded-md border px-4 py-2 text-sm font-semibold transition-colors"
          style={{
            backgroundColor: mode === "custom" ? "var(--brand-primary)" : "var(--bg-surface)",
            borderColor: mode === "custom" ? "var(--brand-primary)" : "var(--border-line)",
            color: mode === "custom" ? "#ffffff" : "var(--text-main)",
          }}
        >
          Tự ghép linh kiện &amp; Đo nghẽn cổ chai
        </button>
      </div>

      {mode === "preset" ? (
        <>
          <section
            className="rounded-lg border p-5 grid grid-cols-1 md:grid-cols-2 gap-5"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
          >
            <div>
              <label htmlFor="pc-usecase" className="block text-xs font-semibold mb-2">
                Kịch bản sử dụng chính
              </label>
              <select
                id="pc-usecase"
                value={useCase}
                onChange={(e) => setUseCase(e.target.value as UseCase)}
                className="w-full rounded-md border px-3 py-2.5 text-sm font-medium"
                style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
              >
                <option value="fco_stream">Đá FC Online + Livestream 1 PC</option>
                <option value="dual_pc">Máy phụ cho hệ thống Dual PC Stream</option>
                <option value="capcut_ai">Dựng video CapCut / Shorts &amp; AI Media</option>
                <option value="aaa_2k">Chơi game nặng AAA độ phân giải 2K</option>
              </select>
            </div>

            <div>
              <div className="text-xs font-semibold mb-2">Ngân sách dự kiến (Thùng máy)</div>
              <div className="grid grid-cols-4 gap-2">
                {(["15", "25", "35", "50"] as BudgetTier[]).map((tier) => {
                  const active = budget === tier;
                  return (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => setBudget(tier)}
                      className="rounded-md border py-2 text-xs font-mono font-bold transition-colors"
                      style={{
                        backgroundColor: active ? "var(--brand-primary)" : "var(--bg-surface)",
                        borderColor: active ? "var(--brand-primary)" : "var(--border-strong)",
                        color: active ? "#ffffff" : "var(--text-main)",
                      }}
                    >
                      {tier === "50" ? "50tr+" : `~${tier}tr`}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          <div className="space-y-4">
            {specs.map((build) => (
              <article
                key={build.name}
                className="rounded-lg border overflow-hidden"
                style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-strong)" }}
              >
                <div
                  className="border-b px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  style={{ borderColor: "var(--border-line)", backgroundColor: "var(--bg-subtle)" }}
                >
                  <div>
                    <h2 className="text-lg font-bold">{build.name}</h2>
                    <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                      {build.summary}
                    </p>
                  </div>
                  <div className="font-mono text-sm font-bold shrink-0" style={{ color: "var(--brand-primary)" }}>
                    {build.estPrice}
                  </div>
                </div>

                <div className="divide-y text-sm" style={{ borderColor: "var(--border-line)" }}>
                  {[
                    { label: "Vi xử lý (CPU)", val: build.cpu },
                    { label: "Bo mạch chủ (Mainboard)", val: build.mainboard },
                    { label: "Bộ nhớ RAM", val: build.ram },
                    { label: "Card đồ họa (VGA)", val: build.gpu },
                    { label: "Ổ cứng SSD NVMe", val: build.ssd },
                    { label: "Nguồn (PSU)", val: build.psu },
                    { label: "Công suất tiêu thụ dự kiến", val: build.wattage },
                  ].map((row) => (
                    <div key={row.label} className="px-5 py-2.5 grid grid-cols-1 sm:grid-cols-3 gap-1">
                      <span className="font-semibold" style={{ color: "var(--text-muted)" }}>
                        {row.label}
                      </span>
                      <span className="sm:col-span-2 font-mono text-[13px]">{row.val}</span>
                    </div>
                  ))}
                </div>

                <div
                  className="border-t px-5 py-3.5 flex flex-wrap items-center gap-3"
                  style={{ borderColor: "var(--border-line)" }}
                >
                  <a
                    href="https://hndshop.vn"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-semibold text-white"
                    style={{ backgroundColor: "var(--brand-primary)" }}
                  >
                    <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Tư vấn lắp máy tại HND Shop</span>
                  </a>
                  <a
                    href="https://binhbecay.com/san-deal"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md border px-4 py-2 text-xs font-semibold"
                    style={{ borderColor: "var(--border-strong)" }}
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Săn mã linh kiện Shopee</span>
                  </a>
                  {build.labSlug && (
                    <Link
                      href={`/lab/${build.labSlug}`}
                      className="text-xs font-semibold underline"
                      style={{ color: "var(--brand-primary)" }}
                    >
                      Xem bài kiểm chứng liên quan
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Cột chọn linh kiện */}
          <section
            className="lg:col-span-7 rounded-lg border p-5 space-y-4"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
          >
            <h2 className="font-bold text-base border-b pb-2.5" style={{ borderColor: "var(--border-line)" }}>
              Tự chọn linh kiện theo nhu cầu
            </h2>

            {[
              { id: "c-cpu", label: "CPU & Bo mạch chủ", val: cpuId, set: setCpuId, list: CPUS },
              { id: "c-gpu", label: "Card đồ họa (VGA)", val: gpuId, set: setGpuId, list: GPUS },
              { id: "c-ram", label: "Bộ nhớ RAM", val: ramId, set: setRamId, list: RAMS },
              { id: "c-ssd", label: "Ổ cứng SSD NVMe", val: ssdId, set: setSsdId, list: SSDS },
              { id: "c-psu", label: "Nguồn (PSU), Case & Tản", val: psuId, set: setPsuId, list: PSUS },
            ].map((field) => (
              <div key={field.id}>
                <label htmlFor={field.id} className="block text-xs font-semibold mb-1">
                  {field.label}
                </label>
                <select
                  id={field.id}
                  value={field.val}
                  onChange={(e) => field.set(e.target.value)}
                  className="w-full rounded-md border px-3 py-2 text-sm"
                  style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
                >
                  {field.list.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.name} — {fmtVnd(opt.price)}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </section>

          {/* Cột đo công suất & báo giá */}
          <aside className="lg:col-span-5 space-y-4">
            <div
              className="rounded-lg border p-5 space-y-4"
              style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-strong)" }}
            >
              <div>
                <div className="text-xs font-semibold" style={{ color: "var(--text-soft)" }}>
                  Tổng chi phí dự kiến (Tham khảo)
                </div>
                <div className="font-mono text-2xl font-bold tabular-nums mt-0.5" style={{ color: "var(--brand-primary)" }}>
                  {fmtVnd(customCalc.totalVnd)}
                </div>
              </div>

              <div className="space-y-1.5 pt-3 border-t" style={{ borderColor: "var(--border-line)" }}>
                <div className="flex justify-between text-xs font-mono">
                  <span>Tải điện dự kiến: ~{customCalc.estWatt}W</span>
                  <span>Nguồn chọn: {customCalc.psu.maxWatt}W ({customCalc.psuUsagePct}%)</span>
                </div>
                <div className="h-2 w-full rounded overflow-hidden" style={{ backgroundColor: "var(--bg-subtle)" }}>
                  <div
                    className="h-full"
                    style={{
                      width: `${customCalc.psuUsagePct}%`,
                      backgroundColor: customCalc.psuStatus.color,
                    }}
                  />
                </div>
                <p className="text-xs font-semibold" style={{ color: customCalc.psuStatus.color }}>
                  {customCalc.psuStatus.text}
                </p>
              </div>

              <div className="space-y-1 pt-3 border-t" style={{ borderColor: "var(--border-line)" }}>
                <div className="text-xs font-bold">Đánh giá cân bằng CPU / VGA</div>
                <p className="text-xs font-semibold" style={{ color: customCalc.balanceNote.color }}>
                  {customCalc.balanceNote.text}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={copyCustomQuote}
                  className="inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs font-semibold"
                  style={{ borderColor: "var(--border-strong)" }}
                >
                  {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span>{copied ? "Đã sao chép" : "Chép bảng cấu hình"}</span>
                </button>
                <button
                  type="button"
                  onClick={exportQuotePng}
                  className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold text-white"
                  style={{ backgroundColor: "var(--brand-primary)" }}
                >
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Xuất ảnh báo giá PNG</span>
                </button>
              </div>

              <a
                href="https://hndshop.vn"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-md border px-4 py-2 text-xs font-semibold"
                style={{ borderColor: "var(--brand-primary)", color: "var(--brand-primary)" }}
              >
                <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Gửi cấu hình này nhờ HND Shop báo giá chuẩn</span>
              </a>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
