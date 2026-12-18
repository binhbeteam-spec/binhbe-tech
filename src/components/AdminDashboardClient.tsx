"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Eye, EyeOff, PenSquare, Plus, Star, Trash2, XCircle } from "lucide-react";
import type {
  ArticleCommentRecord,
  ArticleRecord,
  ArticleStatus,
  PartnerInquiryRecord,
  SetupItemRecord,
  UserRecord,
  UserRole,
} from "@/lib/types";

interface AdminDashboardClientProps {
  currentUser: UserRecord;
  initialArticles: ArticleRecord[];
  initialComments: ArticleCommentRecord[];
  initialInquiries: PartnerInquiryRecord[];
  initialSetupItems: SetupItemRecord[];
  initialUsers: UserRecord[];
  stats: {
    publishedTotal: number;
    pendingCount: number;
    totalViews: number;
    commentsCount: number;
    inquiryCount: number;
  };
}

const STATUS_BADGE: Record<ArticleStatus, { label: string; cls: string }> = {
  published: { label: "Đã xuất bản", cls: "bg-emerald-50 text-emerald-800 border-emerald-200" },
  pending: { label: "Chờ duyệt", cls: "bg-amber-50 text-amber-800 border-amber-200" },
  draft: { label: "Bản nháp", cls: "bg-slate-100 text-slate-700 border-slate-200" },
  rejected: { label: "Từ chối", cls: "bg-red-50 text-red-800 border-red-200" },
};

export function AdminDashboardClient({
  currentUser,
  initialArticles,
  initialComments,
  initialInquiries,
  initialSetupItems,
  initialUsers,
  stats,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"articles" | "comments" | "inquiries" | "setup" | "users">("articles");
  const [statusFilter, setStatusFilter] = useState<"all" | ArticleStatus>("pending");
  const [articles, setArticles] = useState<ArticleRecord[]>(initialArticles);
  const [comments, setComments] = useState<ArticleCommentRecord[]>(initialComments);
  const [inquiries, setInquiries] = useState<PartnerInquiryRecord[]>(initialInquiries);
  const [setupItems, setSetupItems] = useState<SetupItemRecord[]>(initialSetupItems);
  const [users, setUsers] = useState<UserRecord[]>(initialUsers);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [newSetup, setNewSetup] = useState({
    zone: "Capture & Tay cầm",
    name: "",
    role_desc: "",
    specs_summary: "",
    price_label: "",
    deal_url: "https://binhbecay.com/san-deal",
    shop_url: "https://hndshop.vn",
    note: "",
  });

  const pendingCount = articles.filter((a) => a.status === "pending").length;
  const newInquiryCount = inquiries.filter((i) => i.status === "new").length;
  const filteredArticles =
    statusFilter === "all" ? articles : articles.filter((a) => a.status === statusFilter);

  const updateArticleAction = async (
    id: number,
    patch: { status?: ArticleStatus; review_note?: string; featured?: boolean }
  ) => {
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/articles/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = (await res.json()) as { article?: ArticleRecord; error?: string };
      if (!res.ok || !data.article) {
        setFeedback(data.error || "Cập nhật thất bại.");
        return;
      }
      setArticles((prev) => prev.map((a) => (a.id === id ? data.article! : a)));
      setFeedback("Đã cập nhật trạng thái bài viết.");
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleRejectPrompt = (id: number) => {
    const note = window.prompt("Nhập lý do từ chối hoặc yêu cầu chỉnh sửa cho tác giả:");
    if (note === null) return;
    void updateArticleAction(id, { status: "rejected", review_note: note });
  };

  const handleDeleteArticle = async (id: number, title: string) => {
    if (!window.confirm(`Xóa vĩnh viễn bài "${title}"?`)) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/articles/${id}`, { method: "DELETE" });
      if (res.ok) {
        setArticles((prev) => prev.filter((a) => a.id !== id));
        setFeedback("Đã xóa bài viết.");
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleCommentToggle = async (c: ArticleCommentRecord) => {
    const nextStatus = c.status === "approved" ? "hidden" : "approved";
    const res = await fetch("/api/admin/comments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: c.id, status: nextStatus }),
    });
    if (res.ok) {
      setComments((prev) => prev.map((item) => (item.id === c.id ? { ...item, status: nextStatus } : item)));
      setFeedback(nextStatus === "hidden" ? "Đã ẩn bình luận." : "Đã hiện lại bình luận.");
    }
  };

  const handleDeleteComment = async (id: number) => {
    if (!window.confirm("Xóa vĩnh viễn bình luận này?")) return;
    const res = await fetch(`/api/admin/comments?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setComments((prev) => prev.filter((c) => c.id !== id));
      setFeedback("Đã xóa bình luận.");
    }
  };

  const handleInquiryStatus = async (id: number, status: PartnerInquiryRecord["status"]) => {
    const res = await fetch(`/api/partner/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
    }
  };

  const handleAddSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/setup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...newSetup, sort_order: setupItems.length + 1 }),
    });
    const data = (await res.json()) as { item?: SetupItemRecord; error?: string };
    if (res.ok && data.item) {
      setSetupItems((prev) => [...prev, data.item!]);
      setNewSetup({ ...newSetup, name: "", role_desc: "", specs_summary: "", price_label: "", note: "" });
      setFeedback("Đã thêm thiết bị mới vào trang /setup.");
    } else {
      setFeedback(data.error || "Không thể thêm thiết bị.");
    }
  };

  const handleDeleteSetup = async (id: number) => {
    if (!window.confirm("Xóa thiết bị này khỏi danh sách Setup?")) return;
    const res = await fetch(`/api/setup?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setSetupItems((prev) => prev.filter((s) => s.id !== id));
    }
  };

  const handleRoleChange = async (userId: number, role: UserRole) => {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, role }),
    });
    if (res.ok) {
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role } : u)));
      setFeedback("Đã cập nhật quyền thành viên.");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Trung tâm Quản trị &amp; Kiểm duyệt</h1>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            Theo dõi số liệu hệ thống, duyệt bài cộng đồng, kiểm soát bình luận và quản lý đồ nghề.
          </p>
        </div>
        <Link
          href="/viet-bai"
          className="inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-sm font-semibold text-white shrink-0"
          style={{ backgroundColor: "var(--brand-primary)" }}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Viết bài mới (Word Pro)</span>
        </Link>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          { label: "Bài đang xuất bản", value: stats.publishedTotal },
          { label: "Bài chờ duyệt", value: pendingCount, highlight: pendingCount > 0 },
          { label: "Tổng lượt đọc", value: stats.totalViews.toLocaleString("vi-VN") },
          { label: "Bình luận công khai", value: comments.filter((c) => c.status === "approved").length },
          { label: "Liên hệ hợp tác mới", value: newInquiryCount, highlight: newInquiryCount > 0 },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-lg border p-3.5"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: kpi.highlight ? "var(--status-warn)" : "var(--border-line)",
            }}
          >
            <div className="text-xs" style={{ color: "var(--text-soft)" }}>
              {kpi.label}
            </div>
            <div
              className="font-mono text-2xl font-bold tabular-nums mt-1"
              style={{ color: kpi.highlight ? "var(--status-warn)" : "var(--text-main)" }}
            >
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b pb-3" style={{ borderColor: "var(--border-line)" }}>
        {[
          { id: "articles", label: `Bài viết (${articles.length})${pendingCount > 0 ? ` · ${pendingCount} chờ` : ""}` },
          { id: "comments", label: `Bình luận (${comments.length})` },
          { id: "inquiries", label: `Hợp tác (${inquiries.length})${newInquiryCount > 0 ? ` · ${newInquiryCount} mới` : ""}` },
          { id: "setup", label: `Đồ nghề Setup (${setupItems.length})` },
          ...(currentUser.role === "admin" ? [{ id: "users", label: `Thành viên (${users.length})` }] : []),
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className="rounded-md px-3.5 py-2 text-sm font-semibold border transition-colors"
            style={{
              backgroundColor: tab === t.id ? "var(--brand-primary)" : "var(--bg-surface)",
              color: tab === t.id ? "#ffffff" : "var(--text-main)",
              borderColor: tab === t.id ? "var(--brand-primary)" : "var(--border-line)",
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {feedback && (
        <div
          role="status"
          className="rounded-md border px-4 py-2.5 text-sm font-medium"
          style={{
            backgroundColor: "var(--brand-tint)",
            borderColor: "var(--brand-primary)",
            color: "var(--brand-primary)",
          }}
        >
          {feedback}
        </div>
      )}

      {/* TAB 1: BÀI VIẾT */}
      {tab === "articles" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(["pending", "published", "draft", "rejected", "all"] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className="rounded border px-3 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: statusFilter === st ? "var(--brand-tint)" : "var(--bg-surface)",
                  borderColor: statusFilter === st ? "var(--brand-primary)" : "var(--border-line)",
                  color: statusFilter === st ? "var(--brand-primary)" : "var(--text-muted)",
                }}
              >
                {st === "pending"
                  ? "Chờ duyệt"
                  : st === "published"
                    ? "Đã xuất bản"
                    : st === "draft"
                      ? "Bản nháp"
                      : st === "rejected"
                        ? "Đã từ chối"
                        : "Tất cả"}
              </button>
            ))}
          </div>

          <div
            className="rounded-lg border divide-y overflow-hidden"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
          >
            {filteredArticles.length === 0 ? (
              <div className="p-8 text-center text-sm" style={{ color: "var(--text-muted)" }}>
                Không có bài viết nào ở trạng thái này.
              </div>
            ) : (
              filteredArticles.map((art) => {
                const badge = STATUS_BADGE[art.status];
                return (
                  <div key={art.id} className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded border px-2 py-0.5 text-xs font-semibold ${badge.cls}`}>
                          {badge.label}
                        </span>
                        <span className="text-xs font-mono" style={{ color: "var(--text-soft)" }}>
                          /{art.section} · {art.category} · {art.author_name} · {art.views} xem · {art.helpful_votes} hữu ích
                        </span>
                      </div>
                      <div className="font-semibold text-base">{art.title}</div>
                      <p className="text-xs line-clamp-1" style={{ color: "var(--text-muted)" }}>
                        {art.summary}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {art.status !== "published" && (
                        <button
                          type="button"
                          disabled={busyId === art.id}
                          onClick={() => updateArticleAction(art.id, { status: "published" })}
                          className="inline-flex items-center gap-1 rounded px-2.5 py-1.5 text-xs font-semibold text-white"
                          style={{ backgroundColor: "var(--status-ok)" }}
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Duyệt &amp; Đăng</span>
                        </button>
                      )}
                      {art.status === "pending" && (
                        <button
                          type="button"
                          disabled={busyId === art.id}
                          onClick={() => handleRejectPrompt(art.id)}
                          className="inline-flex items-center gap-1 rounded border px-2.5 py-1.5 text-xs font-semibold text-red-700"
                          style={{ borderColor: "#fecaca" }}
                        >
                          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Từ chối</span>
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busyId === art.id}
                        onClick={() => updateArticleAction(art.id, { featured: !art.featured })}
                        className="inline-flex items-center gap-1 rounded border px-2.5 py-1.5 text-xs font-medium"
                        style={{
                          borderColor: art.featured ? "var(--status-warn)" : "var(--border-line)",
                          color: art.featured ? "var(--status-warn)" : "var(--text-muted)",
                        }}
                      >
                        <Star className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{art.featured ? "Đang ghim" : "Ghim"}</span>
                      </button>
                      <Link
                        href={`/viet-bai/${art.id}`}
                        className="inline-flex items-center gap-1 rounded border px-2.5 py-1.5 text-xs font-medium"
                        style={{ borderColor: "var(--border-strong)" }}
                      >
                        <PenSquare className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Sửa</span>
                      </Link>
                      {art.status === "published" && (
                        <Link
                          href={`/${art.section}/${art.slug}`}
                          className="inline-flex items-center gap-1 rounded border px-2.5 py-1.5 text-xs font-medium"
                          style={{ borderColor: "var(--border-line)" }}
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Xem</span>
                        </Link>
                      )}
                      <button
                        type="button"
                        disabled={busyId === art.id}
                        onClick={() => handleDeleteArticle(art.id, art.title)}
                        aria-label={`Xóa ${art.title}`}
                        className="inline-flex items-center rounded border p-1.5 text-red-700"
                        style={{ borderColor: "var(--border-line)" }}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 2: BÌNH LUẬN */}
      {tab === "comments" && (
        <div
          className="rounded-lg border divide-y"
          style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
        >
          {comments.length === 0 ? (
            <div className="p-8 text-center text-sm" style={{ color: "var(--text-muted)" }}>
              Chưa có bình luận nào từ người đọc.
            </div>
          ) : (
            comments.map((c) => (
              <div key={c.id} className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold">{c.author_name}</span>
                    <span
                      className={`rounded border px-1.5 py-0.5 font-semibold ${
                        c.status === "approved"
                          ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                          : "bg-slate-100 text-slate-600 border-slate-200"
                      }`}
                    >
                      {c.status === "approved" ? "Đang hiện" : "Đã ẩn"}
                    </span>
                    <span className="font-mono" style={{ color: "var(--text-soft)" }}>
                      {c.created_at}
                    </span>
                  </div>
                  {c.article_title && c.article_slug && c.article_section && (
                    <Link
                      href={`/${c.article_section}/${c.article_slug}`}
                      className="text-xs font-semibold hover:underline block"
                      style={{ color: "var(--brand-primary)" }}
                    >
                      Bài: {c.article_title}
                    </Link>
                  )}
                  <p className="text-sm whitespace-pre-wrap">{c.content}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCommentToggle(c)}
                    className="inline-flex items-center gap-1 rounded border px-2.5 py-1.5 text-xs font-semibold"
                    style={{ borderColor: "var(--border-strong)" }}
                  >
                    {c.status === "approved" ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Ẩn</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Hiện</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteComment(c.id)}
                    aria-label="Xóa bình luận"
                    className="rounded border p-1.5 text-red-700"
                    style={{ borderColor: "var(--border-line)" }}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: LIÊN HỆ NHÃN HÀNG */}
      {tab === "inquiries" && (
        <div
          className="rounded-lg border divide-y"
          style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
        >
          {inquiries.length === 0 ? (
            <div className="p-8 text-center text-sm" style={{ color: "var(--text-muted)" }}>
              Chưa có yêu cầu hợp tác nào từ trang /partner.
            </div>
          ) : (
            inquiries.map((inq) => (
              <div key={inq.id} className="p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-base">{inq.company_name}</span>{" "}
                    <span className="text-sm" style={{ color: "var(--text-muted)" }}>
                      — {inq.contact_name} ({inq.email})
                    </span>
                  </div>
                  <select
                    aria-label="Trạng thái liên hệ"
                    value={inq.status}
                    onChange={(e) =>
                      handleInquiryStatus(inq.id, e.target.value as PartnerInquiryRecord["status"])
                    }
                    className="rounded border px-2 py-1 text-xs font-semibold"
                    style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
                  >
                    <option value="new">Mới nhận</option>
                    <option value="reviewed">Đã xem</option>
                    <option value="replied">Đã phản hồi</option>
                  </select>
                </div>
                <div className="text-xs font-mono" style={{ color: "var(--text-soft)" }}>
                  Hình thức: {inq.collaboration_type} · Ngân sách: {inq.budget_range} · Ngày: {inq.created_at}
                </div>
                <p className="text-sm whitespace-pre-wrap">{inq.message}</p>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 4: ĐỒ NGHỀ SETUP */}
      {tab === "setup" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div
            className="lg:col-span-7 rounded-lg border divide-y"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
          >
            {setupItems.map((item) => (
              <div key={item.id} className="p-4 flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-xs font-mono" style={{ color: "var(--brand-primary)" }}>
                    {item.zone} · {item.price_label}
                  </span>
                  <div className="font-semibold">{item.name}</div>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                    {item.specs_summary}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteSetup(item.id)}
                  aria-label={`Xóa ${item.name}`}
                  className="rounded border p-1.5 text-red-700 shrink-0"
                  style={{ borderColor: "var(--border-line)" }}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleAddSetup}
            className="lg:col-span-5 rounded-lg border p-4 space-y-3"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
          >
            <h2 className="font-bold text-sm">Thêm thiết bị vào /setup</h2>
            <input
              type="text"
              required
              placeholder="Nhóm (vd: Âm thanh & Tiêu âm)"
              value={newSetup.zone}
              onChange={(e) => setNewSetup({ ...newSetup, zone: e.target.value })}
              className="w-full rounded border px-3 py-2 text-sm"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
            />
            <input
              type="text"
              required
              placeholder="Tên thiết bị *"
              value={newSetup.name}
              onChange={(e) => setNewSetup({ ...newSetup, name: e.target.value })}
              className="w-full rounded border px-3 py-2 text-sm"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
            />
            <input
              type="text"
              placeholder="Vai trò sử dụng"
              value={newSetup.role_desc}
              onChange={(e) => setNewSetup({ ...newSetup, role_desc: e.target.value })}
              className="w-full rounded border px-3 py-2 text-sm"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
            />
            <input
              type="text"
              placeholder="Thông số tóm tắt"
              value={newSetup.specs_summary}
              onChange={(e) => setNewSetup({ ...newSetup, specs_summary: e.target.value })}
              className="w-full rounded border px-3 py-2 text-sm"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
            />
            <input
              type="text"
              placeholder="Giá tham khảo (vd: ~1.250.000₫)"
              value={newSetup.price_label}
              onChange={(e) => setNewSetup({ ...newSetup, price_label: e.target.value })}
              className="w-full rounded border px-3 py-2 text-sm"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
            />
            <textarea
              rows={2}
              placeholder="Ghi chú trải nghiệm thực tế"
              value={newSetup.note}
              onChange={(e) => setNewSetup({ ...newSetup, note: e.target.value })}
              className="w-full rounded border px-3 py-2 text-sm"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
            />
            <button
              type="submit"
              className="w-full rounded px-4 py-2 text-sm font-semibold text-white"
              style={{ backgroundColor: "var(--brand-primary)" }}
            >
              Thêm thiết bị
            </button>
          </form>
        </div>
      )}

      {/* TAB 5: THÀNH VIÊN */}
      {tab === "users" && currentUser.role === "admin" && (
        <div
          className="rounded-lg border divide-y"
          style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
        >
          {users.map((u) => (
            <div key={u.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-semibold">
                  {u.display_name}{" "}
                  <span className="font-mono text-xs" style={{ color: "var(--text-muted)" }}>
                    (@{u.username})
                  </span>
                </div>
                <div className="text-xs" style={{ color: "var(--text-soft)" }}>
                  {u.email || "Chưa cập nhật email"} · Tham gia {u.created_at}
                </div>
              </div>
              <select
                aria-label={`Vai trò của ${u.display_name}`}
                disabled={u.id === currentUser.id}
                value={u.role}
                onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                className="rounded border px-2.5 py-1.5 text-xs font-semibold disabled:opacity-60"
                style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
              >
                <option value="contributor">Cộng tác viên</option>
                <option value="moderator">Kiểm duyệt viên</option>
                <option value="admin">Quản trị viên</option>
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
