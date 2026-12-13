import type { Metadata } from "next";
import { PartnerFormClient } from "@/components/PartnerFormClient";

export const metadata: Metadata = {
  title: "Hợp tác nhãn hàng & Media Kit B2B",
  description:
    "Thông tin hệ sinh thái Bình Be (YouTube, Discord, binhbecay.com, binhbe.tech, HND Gaming Center & HND Shop) và kênh liên hệ hợp tác sản phẩm công nghệ.",
};

const ECOSYSTEM_ROWS = [
  {
    channel: "YouTube & Discord",
    role: "Phễu nội dung video dài, Shorts, Livestream & hỗ trợ kỹ thuật trực tiếp",
    audience: "Game thủ PC/FCO, người tìm hiểu gear, streamer mới",
  },
  {
    channel: "binhbecay.com",
    role: "Cộng đồng FC Online, công cụ đội hình & trạm săn mã giảm giá Shopee",
    audience: "Người chơi FC Online, khán giả livestream hàng ngày",
  },
  {
    channel: "binhbe.tech",
    role: "Công cụ kiểm tra gear trên trình duyệt, Tech Lab kiểm chứng dài hạn & AI Wiki",
    audience: "Game thủ đa nền tảng, creator, người quan tâm phần cứng & tự động hóa",
  },
  {
    channel: "hndshop.vn & HND Gaming Center",
    role: "Bán lẻ PC/gear chính hãng và môi trường kiểm chứng độ bền phần cứng thực tế",
    audience: "Khách mua thiết bị thực tế và người chơi tại phòng máy",
  },
];

export default function PartnerPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-8">
      <header className="border-b pb-5 space-y-2" style={{ borderColor: "var(--border-line)" }}>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Hợp tác Nhãn hàng Công nghệ &amp; Hồ sơ Hệ sinh thái
        </h1>
        <p className="text-sm sm:text-base max-w-3xl" style={{ color: "var(--text-muted)" }}>
          binhbe.tech đồng hành cùng các hãng phần cứng, phụ kiện gaming, thiết bị thu âm và nền tảng
          phần mềm qua những bài kiểm chứng thực tế, minh bạch và lưu trữ lâu dài cho người tìm kiếm.
        </p>
      </header>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div
            className="rounded-lg border overflow-hidden"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-line)",
            }}
          >
            <div className="border-b px-5 py-3 font-bold text-sm" style={{ borderColor: "var(--border-line)", backgroundColor: "var(--bg-subtle)" }}>
              Hệ sinh thái 4 điểm chạm đồng bộ
            </div>
            <div className="divide-y" style={{ borderColor: "var(--border-line)" }}>
              {ECOSYSTEM_ROWS.map((row) => (
                <div key={row.channel} className="p-4 space-y-1">
                  <div className="font-bold text-sm" style={{ color: "var(--brand-primary)" }}>
                    {row.channel}
                  </div>
                  <div className="text-sm">{row.role}</div>
                  <div className="text-xs" style={{ color: "var(--text-soft)" }}>
                    Tệp người dùng: {row.audience}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            className="rounded-lg border p-5 space-y-3"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-line)",
            }}
          >
            <h2 className="font-bold text-base">Nguyên tắc hợp tác minh bạch</h2>
            <ul className="list-disc pl-5 space-y-1.5 text-sm" style={{ color: "var(--text-muted)" }}>
              <li>Mọi bài viết có sản phẩm mượn test hoặc tài trợ đều gắn nhãn công khai ở đầu trang.</li>
              <li>Giữ nguyên phần nhận xét điểm chưa phù hợp để bảo toàn độ tin cậy với người mua thật.</li>
              <li>Hỗ trợ cập nhật nhật ký độ bền sau 30 ngày / 6 tháng khi sản phẩm vận hành tại phòng máy.</li>
            </ul>
          </div>
        </div>

        <div className="lg:col-span-5">
          <PartnerFormClient />
        </div>
      </section>
    </div>
  );
}
