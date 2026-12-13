import type { Metadata } from "next";
import { ExternalLink, ShoppingBag } from "lucide-react";
import { listSetupItems } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Góc làm việc & Đồ nghề thực tế của Bình Be",
  description:
    "Danh sách đầy đủ phần cứng PC, tay cầm, capture card Elgato 4K S, soundcard Maonocaster E2 Gen 2, giải pháp tiêu âm và hạ tầng VPS đang sử dụng.",
};

export default function SetupPage() {
  const items = listSetupItems();
  const zones = Array.from(new Set(items.map((i) => i.zone)));

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-8">
      <header className="border-b pb-5 space-y-2" style={{ borderColor: "var(--border-line)" }}>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Góc làm việc &amp; Thiết bị đang sử dụng thực tế
        </h1>
        <p className="text-sm sm:text-base max-w-3xl" style={{ color: "var(--text-muted)" }}>
          Toàn bộ cấu hình máy tính, thiết bị thu âm, tay cầm và máy chủ VPS phục vụ livestream
          hằng ngày. Danh sách này được cập nhật mỗi khi có thiết bị thay thế mới.
        </p>
      </header>

      <div className="space-y-8">
        {zones.map((zone) => {
          const zoneItems = items.filter((i) => i.zone === zone);
          return (
            <section key={zone} className="space-y-3">
              <h2 className="text-lg font-bold">{zone}</h2>
              <div
                className="rounded-lg border divide-y"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-line)",
                }}
              >
                {zoneItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 max-w-3xl">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="font-bold text-base">{item.name}</h3>
                        {item.price_label && (
                          <span
                            className="rounded border px-2 py-0.5 font-mono text-xs font-semibold"
                            style={{
                              backgroundColor: "var(--bg-subtle)",
                              borderColor: "var(--border-line)",
                              color: "var(--brand-primary)",
                            }}
                          >
                            {item.price_label}
                          </span>
                        )}
                      </div>
                      {item.role_desc && (
                        <div className="text-sm font-medium" style={{ color: "var(--text-main)" }}>
                          Vai trò: {item.role_desc}
                        </div>
                      )}
                      {item.specs_summary && (
                        <p className="text-xs font-mono leading-relaxed" style={{ color: "var(--text-muted)" }}>
                          {item.specs_summary}
                        </p>
                      )}
                      {item.note && (
                        <p className="text-xs italic" style={{ color: "var(--text-soft)" }}>
                          Ghi chú thực tế: {item.note}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <a
                        href={item.deal_url || "https://binhbecay.com/san-deal"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold text-white"
                        style={{ backgroundColor: "var(--brand-primary)" }}
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Săn mã Shopee</span>
                      </a>
                      <a
                        href={item.shop_url || "https://hndshop.vn"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-semibold"
                        style={{ borderColor: "var(--border-strong)" }}
                      >
                        <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>HND Shop</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
