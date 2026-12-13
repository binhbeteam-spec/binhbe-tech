"use client";

import React, { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

export function PartnerFormClient() {
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [collaborationType, setCollaborationType] = useState("Review dài hạn trên Tech Lab & YouTube");
  const [budgetRange, setBudgetRange] = useState("Trao đổi trực tiếp");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/partner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company_name: companyName,
          contact_name: contactName,
          email,
          collaboration_type: collaborationType,
          budget_range: budgetRange,
          message,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Không gửi được thông tin, vui lòng thử lại.");
        return;
      }
      setSubmitted(true);
      setCompanyName("");
      setContactName("");
      setEmail("");
      setMessage("");
    } catch {
      setError("Lỗi mạng khi gửi đề xuất.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div
        role="status"
        className="rounded-lg border p-6 space-y-3"
        style={{
          borderColor: "var(--status-ok)",
          backgroundColor: "#f0fdf4",
          color: "#14532d",
        }}
      >
        <div className="flex items-center gap-2 font-bold text-base">
          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          <span>Đã ghi nhận đề xuất hợp tác</span>
        </div>
        <p className="text-sm">
          Thông tin của đơn vị bạn đã được lưu vào hệ thống quản trị và chuyển tới Bình Be. Chúng tôi
          sẽ phản hồi qua email trong vòng 24–48 giờ làm việc.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="rounded border border-emerald-700 px-3 py-1.5 text-xs font-semibold"
        >
          Gửi thêm đề xuất khác
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border p-5 space-y-4"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-line)",
      }}
    >
      <h2 className="text-lg font-bold">Gửi đề xuất hợp tác trực tiếp</h2>

      {error && (
        <div
          role="alert"
          className="rounded border px-3 py-2 text-xs font-semibold"
          style={{ borderColor: "var(--status-err)", backgroundColor: "#fef2f2", color: "#991b1b" }}
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="p-company" className="block text-xs font-semibold mb-1">
            Tên nhãn hàng / Đơn vị *
          </label>
          <input
            id="p-company"
            type="text"
            required
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="VD: GameSir Việt Nam / Elgato"
            className="w-full rounded-md border px-3 py-2 text-sm"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
          />
        </div>

        <div>
          <label htmlFor="p-contact" className="block text-xs font-semibold mb-1">
            Người phụ trách *
          </label>
          <input
            id="p-contact"
            type="text"
            required
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            placeholder="Họ tên hoặc chức danh"
            className="w-full rounded-md border px-3 py-2 text-sm"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="p-email" className="block text-xs font-semibold mb-1">
            Email liên hệ *
          </label>
          <input
            id="p-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="marketing@company.com"
            className="w-full rounded-md border px-3 py-2 text-sm"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
          />
        </div>

        <div>
          <label htmlFor="p-type" className="block text-xs font-semibold mb-1">
            Hình thức hợp tác
          </label>
          <select
            id="p-type"
            value={collaborationType}
            onChange={(e) => setCollaborationType(e.target.value)}
            className="w-full rounded-md border px-3 py-2 text-sm"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
          >
            <option value="Review dài hạn trên Tech Lab & YouTube">
              Review dài hạn trên Tech Lab &amp; YouTube
            </option>
            <option value="Tài trợ Web Micro-Tool cộng đồng">Tài trợ Web Micro-Tool cộng đồng</option>
            <option value="Kiểm chứng thực tế tại HND Gaming Center">
              Kiểm chứng thực tế tại HND Gaming Center
            </option>
            <option value="Khác">Hình thức khác</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="p-budget" className="block text-xs font-semibold mb-1">
          Ngân sách dự kiến hoặc hình thức mượn thiết bị
        </label>
        <input
          id="p-budget"
          type="text"
          value={budgetRange}
          onChange={(e) => setBudgetRange(e.target.value)}
          placeholder="VD: Gửi mẫu test 3 tháng / Ngân sách chiến dịch..."
          className="w-full rounded-md border px-3 py-2 text-sm"
          style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
        />
      </div>

      <div>
        <label htmlFor="p-msg" className="block text-xs font-semibold mb-1">
          Nội dung chi tiết &amp; sản phẩm dự kiến *
        </label>
        <textarea
          id="p-msg"
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Mô tả ngắn sản phẩm, thời gian dự kiến ra mắt hoặc yêu cầu kiểm thử..."
          className="w-full rounded-md border px-3 py-2 text-sm"
          style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-md px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        style={{ backgroundColor: "var(--brand-primary)" }}
      >
        <Send className="h-4 w-4" aria-hidden="true" />
        <span>{loading ? "Đang gửi..." : "Gửi đề xuất hợp tác"}</span>
      </button>
    </form>
  );
}
