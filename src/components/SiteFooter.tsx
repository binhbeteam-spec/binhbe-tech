import Link from "next/link";

export function SiteFooter() {
  return (
    <footer
      className="mt-16 border-t"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-line)",
      }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2 space-y-2.5">
            <div className="font-bold text-base" style={{ color: "var(--text-main)" }}>
              binhbe.tech — Công cụ, Kiểm chứng Gear &amp; Quy trình AI
            </div>
            <p className="text-sm leading-relaxed max-w-lg" style={{ color: "var(--text-muted)" }}>
              Công cụ chạy thẳng trên trình duyệt, đánh giá phần cứng từ trải nghiệm sử dụng dài hạn và
              các bản thiết kế tự động hóa áp dụng được ngay cho game thủ và người làm nội dung Việt Nam.
            </p>
          </div>

          <div className="space-y-2">
            <div className="text-sm font-semibold" style={{ color: "var(--text-main)" }}>
              Chuyên mục chính
            </div>
            <ul className="space-y-1.5 text-sm" style={{ color: "var(--text-muted)" }}>
              <li>
                <Link href="/tools/gamepad-tester" className="hover:underline">
                  Kiểm tra Tay cầm (Gamepad Tester)
                </Link>
              </li>
              <li>
                <Link href="/tools/stream-calc" className="hover:underline">
                  Tính thông số Livestream OBS
                </Link>
              </li>
              <li>
                <Link href="/tools/pc-builder" className="hover:underline">
                  Gợi ý cấu hình PC &amp; Gear
                </Link>
              </li>
              <li>
                <Link href="/tools/creator-kit" className="hover:underline">
                  Khung an toàn Shorts 9:16
                </Link>
              </li>
              <li>
                <Link href="/viet-bai" className="hover:underline">
                  Đóng góp bài viết cộng đồng
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <div className="text-sm font-semibold" style={{ color: "var(--text-main)" }}>
              Hệ sinh thái Bình Be
            </div>
            <ul className="space-y-1.5 text-sm" style={{ color: "var(--text-muted)" }}>
              <li>
                <a
                  href="https://binhbecay.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  binhbecay.com (FC Online &amp; Live)
                </a>
              </li>
              <li>
                <a
                  href="https://binhbecay.com/san-deal"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  Săn mã giảm giá Shopee
                </a>
              </li>
              <li>
                <a
                  href="https://hndshop.vn"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  HND Shop &amp; Gaming Center
                </a>
              </li>
              <li>
                <Link href="/partner" className="hover:underline">
                  Liên hệ hợp tác nhãn hàng
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div
          className="mt-8 pt-6 border-t flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs"
          style={{
            borderColor: "var(--border-line)",
            color: "var(--text-soft)",
          }}
        >
          <span>© {new Date().getFullYear()} binhbe.tech — Vận hành độc lập tại Việt Nam.</span>
          <span>Mọi bài đánh giá đều ghi rõ tài trợ nếu có và công khai nhược điểm thực tế.</span>
        </div>
      </div>
    </footer>
  );
}
