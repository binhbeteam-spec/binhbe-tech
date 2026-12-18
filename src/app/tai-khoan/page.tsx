import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser, isStaffRole } from "@/lib/auth";
import { listArticles } from "@/lib/db";
import { LogoutButton } from "@/components/LogoutButton";
import { PasswordChangeCard } from "@/components/PasswordChangeCard";
import { SavedBookmarksClient } from "@/components/SavedBookmarksClient";
import { PenSquare, ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<string, { text: string; cls: string }> = {
  published: { text: "Đã xuất bản", cls: "bg-emerald-50 text-emerald-800 border-emerald-200" },
  pending: { text: "Chờ duyệt", cls: "bg-amber-50 text-amber-800 border-amber-200" },
  draft: { text: "Bản nháp", cls: "bg-slate-100 text-slate-700 border-slate-200" },
  rejected: { text: "Cần chỉnh sửa", cls: "bg-red-50 text-red-800 border-red-200" },
};

export default async function TaiKhoanPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/dang-nhap");
  }

  const myArticles = listArticles({ status: "all", authorId: user.id });

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 space-y-6">
      <div
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg border p-5"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-line)",
        }}
      >
        <div className="space-y-1">
          <h1 className="text-xl font-bold">{user.display_name}</h1>
          <p className="text-sm font-mono" style={{ color: "var(--text-muted)" }}>
            @{user.username} · Vai trò:{" "}
            {user.role === "admin"
              ? "Quản trị viên"
              : user.role === "moderator"
                ? "Kiểm duyệt viên"
                : "Cộng tác viên"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/viet-bai"
            className="inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-sm font-semibold text-white"
            style={{ backgroundColor: "var(--brand-primary)" }}
          >
            <PenSquare className="h-4 w-4" aria-hidden="true" />
            <span>Viết bài mới</span>
          </Link>
          {isStaffRole(user.role) && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-sm font-medium"
              style={{ borderColor: "var(--border-strong)" }}
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Trang Quản trị</span>
            </Link>
          )}
          <LogoutButton />
        </div>
      </div>

      <section
        className="rounded-lg border overflow-hidden"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-line)",
        }}
      >
        <div
          className="border-b px-5 py-3.5 flex items-center justify-between"
          style={{ borderColor: "var(--border-line)" }}
        >
          <h2 className="font-bold text-base">Bài viết của bạn ({myArticles.length})</h2>
        </div>

        {myArticles.length === 0 ? (
          <div className="p-8 text-center space-y-3">
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              Bạn chưa có bài viết nào. Hãy mở trình soạn thảo Word để đóng góp bài đầu tiên.
            </p>
            <Link
              href="/viet-bai"
              className="inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-sm font-semibold text-white"
              style={{ backgroundColor: "var(--brand-primary)" }}
            >
              Bắt đầu viết bài
            </Link>
          </div>
        ) : (
          <div className="divide-y" style={{ borderColor: "var(--border-line)" }}>
            {myArticles.map((art) => {
              const badge = STATUS_LABEL[art.status] || STATUS_LABEL.draft;
              return (
                <div
                  key={art.id}
                  className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`inline-block rounded border px-2 py-0.5 text-xs font-semibold ${badge.cls}`}>
                        {badge.text}
                      </span>
                      <span className="text-xs font-mono" style={{ color: "var(--text-soft)" }}>
                        /{art.section} · {art.category} · {art.views} lượt đọc
                      </span>
                    </div>
                    <h3 className="font-semibold text-base truncate">{art.title}</h3>
                    {art.review_note && (
                      <p className="text-xs" style={{ color: "var(--status-warn)" }}>
                        Ghi chú duyệt bài: {art.review_note}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {art.status === "published" && (
                      <Link
                        href={`/${art.section}/${art.slug}`}
                        className="rounded border px-3 py-1.5 text-xs font-medium"
                        style={{ borderColor: "var(--border-line)" }}
                      >
                        Xem bài
                      </Link>
                    )}
                    <Link
                      href={`/viet-bai/${art.id}`}
                      className="rounded border px-3 py-1.5 text-xs font-semibold"
                      style={{
                        borderColor: "var(--brand-primary)",
                        color: "var(--brand-primary)",
                      }}
                    >
                      Sửa bằng Word
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <SavedBookmarksClient />
      <PasswordChangeCard />
    </div>
  );
}
