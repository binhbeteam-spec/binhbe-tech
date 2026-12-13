"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink, ShoppingBag } from "lucide-react";

type UseCase = "fco_stream" | "dual_pc" | "capcut_ai" | "aaa_2k";
type BudgetTier = "15" | "25" | "35" | "50";

interface BuildSpec {
  name: string;
  tierLabel: string;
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
        tierLabel: "Ngân sách ~15 triệu",
        estPrice: "14.800.000₫ – 15.900.000₫",
        cpu: "Intel Core i5-12400F (6 nhân 12 luồng)",
        mainboard: "B760M DDR4 (có 2 khe M.2 NVMe)",
        ram: "16GB DDR4 3200MHz (2×8GB Dual Channel)",
        gpu: "NVIDIA RTX 3060 12GB (NVENC ổn định)",
        ssd: "1TB NVMe PCIe 4.0 (WD SN580 / Kingston)",
        psu: "650W 80 Plus Bronze chuẩn nguồn thực",
        wattage: "~310W khi vừa đá game vừa stream",
        summary: "Chạy FC Online max setting 144fps+ đồng thời stream 1080p60 mượt mà qua NVENC không tụt FPS.",
      },
    ],
    "25": [
      {
        name: "Cấu hình FCO + Stream AV1 (RTX 4060)",
        tierLabel: "Ngân sách ~25 triệu",
        estPrice: "23.500.000₫ – 25.500.000₫",
        cpu: "Intel Core i5-14400F hoặc AMD Ryzen 5 7500F",
        mainboard: "B760M DDR5 / B650M DDR5",
        ram: "32GB DDR5 5600/6000MHz (2×16GB)",
        gpu: "NVIDIA RTX 4060 8GB (NVENC Gen 8 hỗ trợ AV1)",
        ssd: "1TB Kingston KC3000 (Hệ thống) + 1TB SSD phụ lưu VOD",
        psu: "650W – 750W 80 Plus Bronze/Gold",
        wattage: "~290W toàn hệ thống",
        summary: "Dư sức chạy song song FC Online, OBS AV1 1440p60, đọc chat & bộ lọc tiếng ồn mic cùng lúc.",
        labSlug: "stream-1-pc-hay-dual-pc-intel-arc-a380-vs-rtx-4060",
      },
    ],
    "35": [
      {
        name: "Cấu hình 1 PC Đa nhiệm (Chơi + Live + Cắt Shorts)",
        tierLabel: "Ngân sách ~35 triệu",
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
        tierLabel: "Ngân sách 50 triệu+",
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
        tierLabel: "Ngân sách ~15 triệu (Máy phụ + Capture)",
        estPrice: "13.500.000₫ – 15.500.000₫",
        cpu: "Intel Core i3-12100F hoặc i5-12400F",
        mainboard: "H610M / B760M (Bắt buộc bật Resizable BAR trong BIOS)",
        ram: "16GB DDR4 3200MHz",
        gpu: "Intel Arc A380 6GB (QuickSync AV1 75W)",
        ssd: "1TB NVMe PCIe 4.0 lưu bản ghi OBS",
        psu: "500W 80 Plus Bronze + Elgato 4K S gắn ngoài",
        wattage: "~140W cực tiết kiệm điện",
        summary: "Gánh toàn bộ OBS, overlay, bot chat giúp máy chính giữ trọn vẹn 100% FPS.",
        labSlug: "danh-gia-elgato-4k-s-cho-creator-viet",
      },
    ],
    "25": [
      {
        name: "Máy Stream phụ RTX 4060 + Elgato 4K S",
        tierLabel: "Ngân sách ~25 triệu",
        estPrice: "22.500.000₫ – 25.000.000₫",
        cpu: "Intel Core i5-13400 / 14400",
        mainboard: "B760M nhiều cổng USB 3.2 Gen 1/2",
        ram: "32GB DDR5",
        gpu: "NVIDIA RTX 4060 8GB (NVENC AV1 + NVIDIA Broadcast)",
        ssd: "2TB Kingston KC3000 lưu toàn bộ VOD chất lượng cao",
        psu: "650W 80 Plus Bronze + Elgato 4K S",
        wattage: "~210W",
        summary: "Cắm phát chạy ngay độ ổn định cực cao cho các buổi live kéo dài 6–8 tiếng.",
        labSlug: "danh-gia-elgato-4k-s-cho-creator-viet",
      },
    ],
    "35": [
      {
        name: "Combo Dual PC cân bằng (Máy phụ + Nâng cấp mạng/Audio)",
        tierLabel: "Ngân sách ~35 triệu",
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
        name: "Trạm phát sóng Dual PC + NAS lưu trữ cục bộ",
        tierLabel: "Ngân sách 50 triệu+",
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
        tierLabel: "Ngân sách ~15 triệu",
        estPrice: "14.500.000₫ – 15.800.000₫",
        cpu: "Intel Core i5-13400 (có iGPU QuickSync giải mã video)",
        mainboard: "B760M DDR4",
        ram: "32GB DDR4 3200MHz (2×16GB)",
        gpu: "RTX 3050 6GB/8GB hoặc RTX 3060 12GB cũ bảo hành dài",
        ssd: "1TB NVMe PCIe 4.0 có DRAM",
        psu: "550W Bronze",
        wattage: "~240W",
        summary: "Ưu tiên 32GB RAM và iGPU Intel QuickSync để kéo timeline CapCut mượt không cần proxy.",
      },
    ],
    "25": [
      {
        name: "Máy dựng video 4K & Xử lý AI vừa phải",
        tierLabel: "Ngân sách ~25 triệu",
        estPrice: "24.500.000₫ – 26.000.000₫",
        cpu: "Intel Core i5-14600K (có QuickSync)",
        mainboard: "B760M DDR5",
        ram: "32GB DDR5",
        gpu: "NVIDIA RTX 4060 Ti 16GB hoặc RTX 3060 12GB (nhiều VRAM)",
        ssd: "1TB hệ thống + 2TB Kingston KC3000 làm ổ Cache",
        psu: "650W Gold",
        wattage: "~320W",
        summary: "Dung lượng VRAM 12-16GB và 2TB SSD TBW cao giúp render hàng loạt clip Shorts nhanh.",
      },
    ],
    "35": [
      {
        name: "Workstation Dựng phim 4K + AI Media cục bộ",
        tierLabel: "Ngân sách ~35 triệu",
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
        tierLabel: "Ngân sách 50 triệu+",
        estPrice: "50.000.000₫ – 58.000.000₫",
        cpu: "Intel Core Ultra 7 265K hoặc Ryzen 9 9900X",
        mainboard: "Z890 / X870",
        ram: "64GB DDR5",
        gpu: "NVIDIA RTX 4070 Ti Super 16GB / RTX 5070 Ti 16GB",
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
        tierLabel: "Ngân sách ~15 triệu",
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
        tierLabel: "Ngân sách ~25 triệu",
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
        tierLabel: "Ngân sách ~35 triệu",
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
        tierLabel: "Ngân sách 50 triệu+",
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

export function PcBuilderClient() {
  const [useCase, setUseCase] = useState<UseCase>("fco_stream");
  const [budget, setBudget] = useState<BudgetTier>("25");

  const specs = useMemo(() => BUILDS[useCase][budget], [useCase, budget]);

  return (
    <div className="space-y-6">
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
    </div>
  );
}
