"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, ImagePlus, Plus, RotateCcw, Save, Send, Trash2, UploadCloud } from "lucide-react";
import { WordEditor } from "./WordEditor";
import type { ArticleMeta, ArticleRecord, ArticleSection, ArticleStatus, UserRecord } from "@/lib/types";

const CATEGORIES_BY_SECTION: Record<ArticleSection, string[]> = {
  lab: ["Tay cầm", "Âm thanh", "Capture Card", "Lưu trữ & PC", "Màn hình & Khác", "Điện thoại"],
  ai: ["Video Automation", "VPS & Agent", "Kịch bản & Edit", "AI Media", "Công cụ nội bộ"],
  wiki: ["Tay cầm & FCO", "OBS & Livestream", "Âm thanh & Phòng thu", "VPS & Mạng", "Windows & SSD"],
};

const AUTOSAVE_KEY = "binhbe_word_autosave_v2";

interface AutosaveSnapshot {
  section: ArticleSection;
  category: string;
  title: string;
  summary: string;
  contentHtml: string;
  tagsText: string;
  meta: ArticleMeta;
  savedAt: string;
}

interface ArticleEditorStudioProps {
  user: UserRecord | null;
  initialArticle?: ArticleRecord | null;
}

export function ArticleEditorStudio({ user, initialArticle }: ArticleEditorStudioProps) {
  const router = useRouter();
  const isStaff = user?.role === "admin" || user?.role === "moderator";
  const isEditing = Boolean(initialArticle?.id);

  const [section, setSection] = useState<ArticleSection>(initialArticle?.section || "lab");
  const [category, setCategory] = useState<string>(
    initialArticle?.category || CATEGORIES_BY_SECTION[initialArticle?.section || "lab"][0]
  );
  const [title, setTitle] = useState(initialArticle?.title || "");
  const [summary, setSummary] = useState(initialArticle?.summary || "");
  const [contentHtml, setContentHtml] = useState(
    initialArticle?.content_html ||
      "<h2>Đặt vấn đề</h2><p>Mô tả ngắn gọn bối cảnh hoặc thiết bị bạn muốn chia sẻ với cộng đồng...</p><h2>Chi tiết thực tế</h2><p>Ghi rõ các bước thực hiện, số liệu đo được hoặc cảm nhận sử dụng...</p>"
  );
  const [editorSyncVersion, setEditorSyncVersion] = useState(0);
  const [coverImage, setCoverImage] = useState(initialArticle?.cover_image || "");
  const [tagsText, setTagsText] = useState(initialArticle?.tags.join(", ") || "");
  const [authorName, setAuthorName] = useState(
    initialArticle?.author_name || user?.display_name || ""
  );
  const [authorContact, setAuthorContact] = useState(initialArticle?.author_contact || "");
  const [featured, setFeatured] = useState(initialArticle?.featured || false);
  const [meta, setMeta] = useState<ArticleMeta>(initialArticle?.meta || {});

  const [pendingDraft, setPendingDraft] = useState<AutosaveSnapshot | null>(null);
  const [autoSavedLabel, setAutoSavedLabel] = useState<string>("");

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [submittedArticle, setSubmittedArticle] = useState<ArticleRecord | null>(null);

  const coverFileRef = useRef<HTMLInputElement>(null);
  const [uploadingCover, setUploadingCover] = useState(false);

  // Kiểm tra bản nháp tự lưu cục bộ khi mở trang viết bài mới
  useEffect(() => {
    if (isEditing) return;
    const timer = window.setTimeout(() => {
      try {
        const raw = localStorage.getItem(AUTOSAVE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw) as AutosaveSnapshot;
        if (parsed && (parsed.title?.trim() || parsed.contentHtml?.length > 180)) {
          setPendingDraft(parsed);
        }
      } catch {
        // Bỏ qua
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [isEditing]);

  // Tự động lưu bản nháp cục bộ sau 1.8 giây ngừng gõ
  useEffect(() => {
    if (isEditing) return;
    if (!title.trim() && contentHtml.length < 180) return;
    const t = window.setTimeout(() => {
      try {
        const snap: AutosaveSnapshot = {
          section,
          category,
          title,
          summary,
          contentHtml,
          tagsText,
          meta,
          savedAt: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
        };
        localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(snap));
        setAutoSavedLabel(`Đã tự lưu cục bộ lúc ${snap.savedAt}`);
      } catch {
        // Bỏ qua
      }
    }, 1800);
    return () => window.clearTimeout(t);
  }, [isEditing, section, category, title, summary, contentHtml, tagsText, meta]);

  const restoreLocalDraft = () => {
    if (!pendingDraft) return;
    setSection(pendingDraft.section);
    setCategory(pendingDraft.category);
    setTitle(pendingDraft.title);
    setSummary(pendingDraft.summary);
    setContentHtml(pendingDraft.contentHtml);
    setTagsText(pendingDraft.tagsText);
    setMeta(pendingDraft.meta || {});
    setEditorSyncVersion((v) => v + 1);
    setPendingDraft(null);
  };

  const discardLocalDraft = () => {
    try {
      localStorage.removeItem(AUTOSAVE_KEY);
    } catch {
      // Bỏ qua
    }
    setPendingDraft(null);
  };

  const handleSectionChange = (next: ArticleSection) => {
    setSection(next);
    const list = CATEGORIES_BY_SECTION[next];
    if (!list.includes(category)) {
      setCategory(list[0]);
    }
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadingCover(true);
    setErrorMsg(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setErrorMsg(data.error || "Không thể tải ảnh bìa.");
        return;
      }
      setCoverImage(data.url);
    } catch {
      setErrorMsg("Lỗi kết nối khi tải ảnh bìa.");
    } finally {
      setUploadingCover(false);
    }
  };

  const handleSave = async (targetStatus: ArticleStatus) => {
    setErrorMsg(null);
    setSuccessMsg(null);

    if (title.trim().length < 8) {
      setErrorMsg("Tiêu đề bài viết cần dài tối thiểu 8 ký tự.");
      return;
    }

    setSaving(true);
    try {
      const tags = tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 8);

      const cleanedMeta: ArticleMeta = {
        ...meta,
        specs: (meta.specs || []).filter((r) => r.label.trim() && r.value.trim()),
        scores: (meta.scores || []).filter((s) => s.label.trim() && Number.isFinite(s.score)),
        durabilityLogs: (meta.durabilityLogs || []).filter(
          (l) => l.milestone.trim() && l.note.trim()
        ),
      };

      const payload = {
        section,
        category,
        title: title.trim(),
        summary: summary.trim(),
        content_html: contentHtml,
        cover_image: coverImage.trim(),
        author_name: authorName.trim() || "Cộng tác viên",
        author_contact: authorContact.trim(),
        status: targetStatus,
        tags,
        meta: cleanedMeta,
        featured: isStaff ? featured : false,
      };

      const res = await fetch(
        isEditing ? `/api/articles/${initialArticle!.id}` : "/api/articles",
        {
          method: isEditing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = (await res.json()) as { article?: ArticleRecord; error?: string };
      if (!res.ok || !data.article) {
        setErrorMsg(data.error || "Không thể lưu bài viết.");
        return;
      }

      if (!isEditing) {
        try {
          localStorage.removeItem(AUTOSAVE_KEY);
        } catch {
          // Bỏ qua
        }
      }

      setSubmittedArticle(data.article);
      if (data.article.status === "published") {
        setSuccessMsg("Đã xuất bản bài viết lên trang công khai.");
        router.refresh();
      } else if (data.article.status === "pending") {
        setSuccessMsg(
          "Đã gửi bài viết thành công! Bài của bạn đang chờ Bình Be kiểm duyệt trước khi lên trang."
        );
      } else {
        setSuccessMsg("Đã lưu bản nháp.");
      }
    } catch {
      setErrorMsg("Mất kết nối khi lưu bài viết. Vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  };

  // Helpers cho danh sách động trong Tech Lab
  const specsList = meta.specs || [];
  const scoresList = meta.scores || [];
  const logsList = meta.durabilityLogs || [];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 space-y-5">
      {/* Thanh tiêu đề tài liệu */}
      <div
        className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-lg border p-4"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-line)",
        }}
      >
        <div className="space-y-1">
          <h1 className="text-xl font-bold tracking-tight" style={{ color: "var(--text-main)" }}>
            {isEditing ? "Chỉnh sửa bài viết" : "Trình soạn thảo & Đóng góp bài viết (Word Pro)"}
          </h1>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            Hỗ trợ dán trực tiếp từ Word, chọn mẫu Tech Lab / Wiki / AI, chèn bảng, tải ảnh, xem
            trước và tự động lưu nháp trên máy.
            {autoSavedLabel && (
              <span className="ml-2 font-mono text-xs" style={{ color: "var(--status-ok)" }}>
                · {autoSavedLabel}
              </span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {user && (
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave("draft")}
              className="inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-sm font-medium transition-colors disabled:opacity-50"
              style={{
                borderColor: "var(--border-strong)",
                color: "var(--text-main)",
              }}
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>Lưu nháp</span>
            </button>
          )}

          {isStaff ? (
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave("published")}
              className="inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-sm font-semibold text-white transition-colors disabled:opacity-50"
              style={{ backgroundColor: "var(--brand-primary)" }}
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>{saving ? "Đang lưu..." : "Xuất bản ngay"}</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave("pending")}
              className="inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-sm font-semibold text-white transition-colors disabled:opacity-50"
              style={{ backgroundColor: "var(--brand-primary)" }}
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>{saving ? "Đang gửi..." : "Gửi duyệt bài viết"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Khôi phục bản nháp tự lưu */}
      {pendingDraft && (
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-3 text-xs"
          style={{
            borderColor: "var(--status-warn)",
            backgroundColor: "#fffbeb",
            color: "#78350f",
          }}
        >
          <span>
            Phát hiện bản nháp bạn đang soạn dở lúc <strong>{pendingDraft.savedAt}</strong>
            {pendingDraft.title ? ` (“${pendingDraft.title}”)` : ""}.
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={restoreLocalDraft}
              className="inline-flex items-center gap-1 rounded px-3 py-1.5 font-semibold text-white"
              style={{ backgroundColor: "var(--brand-primary)" }}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Khôi phục bản nháp</span>
            </button>
            <button
              type="button"
              onClick={discardLocalDraft}
              className="rounded border border-amber-400 px-2.5 py-1.5 font-medium"
            >
              Bỏ qua
            </button>
          </div>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="rounded-lg border px-4 py-3 text-sm font-medium"
          style={{
            borderColor: "var(--status-err)",
            backgroundColor: "#fef2f2",
            color: "#991b1b",
          }}
        >
          {errorMsg}
        </div>
      )}

      {successMsg && submittedArticle && (
        <div
          role="status"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm"
          style={{
            borderColor: "var(--status-ok)",
            backgroundColor: "#f0fdf4",
            color: "#166534",
          }}
        >
          <div className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{successMsg}</span>
          </div>
          <div className="flex items-center gap-3 shrink-0 font-semibold">
            {submittedArticle.status === "published" && (
              <Link
                href={`/${submittedArticle.section}/${submittedArticle.slug}`}
                className="underline"
              >
                Xem bài đã đăng
              </Link>
            )}
            {user && (
              <Link href="/tai-khoan" className="underline">
                Quản lý bài của tôi
              </Link>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-4 min-w-0">
          <div
            className="rounded-lg border p-4 space-y-4"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-line)",
            }}
          >
            <div>
              <label
                htmlFor="article-title"
                className="block text-sm font-semibold mb-1.5"
                style={{ color: "var(--text-main)" }}
              >
                Tiêu đề bài viết <span style={{ color: "var(--status-err)" }}>*</span>
              </label>
              <input
                id="article-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ví dụ: Đánh giá tay cầm GameSir sau 3 tháng đá FC Online..."
                className="w-full rounded-md border px-3 py-2.5 text-base font-semibold"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-strong)",
                  color: "var(--text-main)",
                }}
              />
            </div>

            <div>
              <label
                htmlFor="article-summary"
                className="block text-sm font-semibold mb-1.5"
                style={{ color: "var(--text-main)" }}
              >
                Tóm tắt ngắn (hiển thị ngoài danh sách &amp; mô tả Google)
              </label>
              <textarea
                id="article-summary"
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Tóm tắt trong 1-2 câu điểm mấu chốt của bài viết..."
                className="w-full rounded-md border px-3 py-2 text-sm"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-strong)",
                  color: "var(--text-main)",
                }}
              />
            </div>
          </div>

          <WordEditor
            initialHtml={contentHtml}
            externalVersion={editorSyncVersion}
            onChangeHtml={setContentHtml}
          />
        </div>

        {/* Cột thuộc tính & Trình dựng dữ liệu cấu trúc */}
        <aside className="xl:col-span-4 space-y-4">
          <div
            className="rounded-lg border p-4 space-y-4"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-line)",
            }}
          >
            <h2 className="text-sm font-bold border-b pb-2" style={{ borderColor: "var(--border-line)" }}>
              Phân loại &amp; Tác giả
            </h2>

            <div>
              <label htmlFor="article-section" className="block text-xs font-semibold mb-1">
                Chuyên mục đăng tải
              </label>
              <select
                id="article-section"
                value={section}
                onChange={(e) => handleSectionChange(e.target.value as ArticleSection)}
                className="w-full rounded-md border px-3 py-2 text-sm"
                style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-strong)" }}
              >
                <option value="lab">Tech Lab (Đánh giá &amp; So sánh Gear)</option>
                <option value="ai">AI &amp; Tự động hóa (Blueprint)</option>
                <option value="wiki">Tech Wiki (Hướng dẫn sửa lỗi)</option>
              </select>
            </div>

            <div>
              <label htmlFor="article-category" className="block text-xs font-semibold mb-1">
                Danh mục chi tiết
              </label>
              <select
                id="article-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-md border px-3 py-2 text-sm"
                style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-strong)" }}
              >
                {CATEGORIES_BY_SECTION[section].map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="article-tags" className="block text-xs font-semibold mb-1">
                Thẻ từ khóa (cách nhau bằng dấu phẩy)
              </label>
              <input
                id="article-tags"
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="FC Online, Tay cầm, OBS, VPS..."
                className="w-full rounded-md border px-3 py-2 text-sm"
                style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-strong)" }}
              />
            </div>

            <div>
              <label htmlFor="article-cover" className="block text-xs font-semibold mb-1">
                Ảnh bìa (tùy chọn)
              </label>
              <div className="flex gap-2">
                <input
                  id="article-cover"
                  type="text"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="/api/uploads/... hoặc URL ảnh"
                  className="flex-1 min-w-0 rounded-md border px-2.5 py-2 text-xs"
                  style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-strong)" }}
                />
                <input
                  ref={coverFileRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleCoverUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingCover}
                  onClick={() => coverFileRef.current?.click()}
                  className="inline-flex items-center gap-1 rounded-md border px-2.5 py-2 text-xs font-medium shrink-0"
                  style={{ borderColor: "var(--border-strong)" }}
                >
                  <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{uploadingCover ? "Đang tải" : "Tải lên"}</span>
                </button>
              </div>
            </div>

            {!user && (
              <div className="space-y-3 pt-2 border-t" style={{ borderColor: "var(--border-line)" }}>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                  Gửi bài ngay không cần tài khoản, hoặc{" "}
                  <Link href="/dang-nhap" className="underline font-semibold">
                    đăng nhập / đăng ký
                  </Link>{" "}
                  để lưu nháp và theo dõi duyệt bài.
                </p>
                <div>
                  <label htmlFor="guest-author" className="block text-xs font-semibold mb-1">
                    Tên tác giả hiển thị
                  </label>
                  <input
                    id="guest-author"
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Tên hoặc nickname Discord của bạn"
                    className="w-full rounded-md border px-3 py-2 text-sm"
                    style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-strong)" }}
                  />
                </div>
                <div>
                  <label htmlFor="guest-contact" className="block text-xs font-semibold mb-1">
                    Discord / Email liên hệ (không công khai)
                  </label>
                  <input
                    id="guest-contact"
                    type="text"
                    value={authorContact}
                    onChange={(e) => setAuthorContact(e.target.value)}
                    placeholder="@discord hoặc email để admin phản hồi"
                    className="w-full rounded-md border px-3 py-2 text-sm"
                    style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-strong)" }}
                  />
                </div>
              </div>
            )}

            {isStaff && (
              <label className="flex items-center gap-2 pt-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                />
                <span>Ghim bài viết nổi bật trên trang chủ</span>
              </label>
            )}
          </div>

          {/* Thông số cấu trúc theo chuyên mục */}
          <div
            className="rounded-lg border p-4 space-y-3.5"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
          >
            <h2 className="text-sm font-bold border-b pb-2" style={{ borderColor: "var(--border-line)" }}>
              Dữ liệu cấu trúc ({section === "lab" ? "Tech Lab" : section === "ai" ? "AI Blueprint" : "Tech Wiki"})
            </h2>

            {section === "lab" && (
              <>
                <div>
                  <label htmlFor="meta-product" className="block text-xs font-semibold mb-1">
                    Tên sản phẩm đánh giá
                  </label>
                  <input
                    id="meta-product"
                    type="text"
                    value={meta.productName || ""}
                    onChange={(e) => setMeta({ ...meta, productName: e.target.value })}
                    placeholder="VD: GameSir Cyclone 2"
                    className="w-full rounded-md border px-2.5 py-1.5 text-sm"
                    style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="meta-price" className="block text-xs font-semibold mb-1">
                      Tầm giá tham khảo
                    </label>
                    <input
                      id="meta-price"
                      type="text"
                      value={meta.priceRange || ""}
                      onChange={(e) => setMeta({ ...meta, priceRange: e.target.value })}
                      placeholder="1.200.000₫"
                      className="w-full rounded-md border px-2.5 py-1.5 text-sm"
                      style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
                    />
                  </div>
                  <div>
                    <label htmlFor="meta-score" className="block text-xs font-semibold mb-1">
                      Điểm thực chiến (/10)
                    </label>
                    <input
                      id="meta-score"
                      type="number"
                      step="0.1"
                      min="1"
                      max="10"
                      value={meta.scoreOverall ?? ""}
                      onChange={(e) =>
                        setMeta({
                          ...meta,
                          scoreOverall: e.target.value ? Number(e.target.value) : undefined,
                        })
                      }
                      placeholder="8.8"
                      className="w-full rounded-md border px-2.5 py-1.5 text-sm font-mono"
                      style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="meta-yt" className="block text-xs font-semibold mb-1">
                    Link video YouTube review (tùy chọn)
                  </label>
                  <input
                    id="meta-yt"
                    type="url"
                    value={meta.youtubeUrl || ""}
                    onChange={(e) => setMeta({ ...meta, youtubeUrl: e.target.value })}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full rounded-md border px-2.5 py-1.5 text-xs"
                    style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
                  />
                </div>

                <div>
                  <label htmlFor="meta-goodfor" className="block text-xs font-semibold mb-1">
                    Ai nên mua
                  </label>
                  <textarea
                    id="meta-goodfor"
                    rows={2}
                    value={meta.goodFor || ""}
                    onChange={(e) => setMeta({ ...meta, goodFor: e.target.value })}
                    className="w-full rounded-md border px-2.5 py-1.5 text-xs"
                    style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
                  />
                </div>

                <div>
                  <label htmlFor="meta-skipif" className="block text-xs font-semibold mb-1">
                    Ai nên bỏ qua / Nhược điểm
                  </label>
                  <textarea
                    id="meta-skipif"
                    rows={2}
                    value={meta.skipIf || ""}
                    onChange={(e) => setMeta({ ...meta, skipIf: e.target.value })}
                    className="w-full rounded-md border px-2.5 py-1.5 text-xs"
                    style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
                  />
                </div>

                {/* Bộ dựng Điểm thành phần */}
                <div className="space-y-2 pt-2 border-t" style={{ borderColor: "var(--border-line)" }}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">Điểm thành phần ({scoresList.length})</span>
                    <button
                      type="button"
                      onClick={() =>
                        setMeta({ ...meta, scores: [...scoresList, { label: "", score: 8.5 }] })
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold"
                      style={{ color: "var(--brand-primary)" }}
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Thêm tiêu chí</span>
                    </button>
                  </div>
                  {scoresList.map((sc, idx) => (
                    <div key={idx} className="flex gap-1.5 items-center">
                      <input
                        type="text"
                        placeholder="Tiêu chí (vd: Độ bền)"
                        value={sc.label}
                        onChange={(e) => {
                          const next = [...scoresList];
                          next[idx] = { ...sc, label: e.target.value };
                          setMeta({ ...meta, scores: next });
                        }}
                        className="flex-1 min-w-0 rounded border px-2 py-1 text-xs"
                        style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
                      />
                      <input
                        type="number"
                        step="0.1"
                        min="1"
                        max="10"
                        value={sc.score}
                        onChange={(e) => {
                          const next = [...scoresList];
                          next[idx] = { ...sc, score: Number(e.target.value) };
                          setMeta({ ...meta, scores: next });
                        }}
                        className="w-16 rounded border px-2 py-1 text-xs font-mono"
                        style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
                      />
                      <button
                        type="button"
                        aria-label="Xóa tiêu chí"
                        onClick={() =>
                          setMeta({ ...meta, scores: scoresList.filter((_, i) => i !== idx) })
                        }
                        className="p-1 text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Bộ dựng Bảng thông số */}
                <div className="space-y-2 pt-2 border-t" style={{ borderColor: "var(--border-line)" }}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">Thông số kỹ thuật ({specsList.length})</span>
                    <button
                      type="button"
                      onClick={() =>
                        setMeta({ ...meta, specs: [...specsList, { label: "", value: "" }] })
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold"
                      style={{ color: "var(--brand-primary)" }}
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Thêm dòng</span>
                    </button>
                  </div>
                  {specsList.map((row, idx) => (
                    <div key={idx} className="flex gap-1.5 items-center">
                      <input
                        type="text"
                        placeholder="Tên thông số"
                        value={row.label}
                        onChange={(e) => {
                          const next = [...specsList];
                          next[idx] = { ...row, label: e.target.value };
                          setMeta({ ...meta, specs: next });
                        }}
                        className="w-2/5 rounded border px-2 py-1 text-xs"
                        style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
                      />
                      <input
                        type="text"
                        placeholder="Giá trị đo được"
                        value={row.value}
                        onChange={(e) => {
                          const next = [...specsList];
                          next[idx] = { ...row, value: e.target.value };
                          setMeta({ ...meta, specs: next });
                        }}
                        className="flex-1 min-w-0 rounded border px-2 py-1 text-xs"
                        style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
                      />
                      <button
                        type="button"
                        aria-label="Xóa dòng thông số"
                        onClick={() =>
                          setMeta({ ...meta, specs: specsList.filter((_, i) => i !== idx) })
                        }
                        className="p-1 text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Bộ dựng Nhật ký độ bền */}
                <div className="space-y-2 pt-2 border-t" style={{ borderColor: "var(--border-line)" }}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">Nhật ký độ bền ({logsList.length})</span>
                    <button
                      type="button"
                      onClick={() =>
                        setMeta({
                          ...meta,
                          durabilityLogs: [...logsList, { milestone: "Sau 30 ngày", note: "" }],
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold"
                      style={{ color: "var(--brand-primary)" }}
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Thêm mốc</span>
                    </button>
                  </div>
                  {logsList.map((log, idx) => (
                    <div key={idx} className="space-y-1 rounded border p-2" style={{ borderColor: "var(--border-line)" }}>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          placeholder="Mốc (vd: Ngày 1 / Sau 6 tháng)"
                          value={log.milestone}
                          onChange={(e) => {
                            const next = [...logsList];
                            next[idx] = { ...log, milestone: e.target.value };
                            setMeta({ ...meta, durabilityLogs: next });
                          }}
                          className="flex-1 rounded border px-2 py-1 text-xs font-mono"
                          style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
                        />
                        <button
                          type="button"
                          aria-label="Xóa mốc độ bền"
                          onClick={() =>
                            setMeta({
                              ...meta,
                              durabilityLogs: logsList.filter((_, i) => i !== idx),
                            })
                          }
                          className="p-1 text-red-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        placeholder="Ghi nhận độ bền thực tế..."
                        value={log.note}
                        onChange={(e) => {
                          const next = [...logsList];
                          next[idx] = { ...log, note: e.target.value };
                          setMeta({ ...meta, durabilityLogs: next });
                        }}
                        className="w-full rounded border px-2 py-1 text-xs"
                        style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
                      />
                    </div>
                  ))}
                </div>

                <label className="flex items-center gap-2 pt-1 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(meta.sponsored)}
                    onChange={(e) => setMeta({ ...meta, sponsored: e.target.checked })}
                  />
                  <span>Gắn nhãn minh bạch sản phẩm mượn / tài trợ</span>
                </label>

                <div>
                  <label htmlFor="meta-deal" className="block text-xs font-semibold mb-1">
                    Link săn mã giảm giá (binhbecay.com/san-deal)
                  </label>
                  <input
                    id="meta-deal"
                    type="url"
                    value={meta.dealUrl || "https://binhbecay.com/san-deal"}
                    onChange={(e) => setMeta({ ...meta, dealUrl: e.target.value })}
                    className="w-full rounded-md border px-2.5 py-1.5 text-xs"
                    style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
                  />
                </div>
                <div>
                  <label htmlFor="meta-shop" className="block text-xs font-semibold mb-1">
                    Link mua chính hãng (hndshop.vn)
                  </label>
                  <input
                    id="meta-shop"
                    type="url"
                    value={meta.shopUrl || "https://hndshop.vn"}
                    onChange={(e) => setMeta({ ...meta, shopUrl: e.target.value })}
                    className="w-full rounded-md border px-2.5 py-1.5 text-xs"
                    style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
                  />
                </div>
              </>
            )}

            {section === "ai" && (
              <>
                <div>
                  <label htmlFor="meta-diff" className="block text-xs font-semibold mb-1">
                    Độ khó triển khai
                  </label>
                  <select
                    id="meta-diff"
                    value={meta.difficulty || "Cơ bản"}
                    onChange={(e) =>
                      setMeta({
                        ...meta,
                        difficulty: e.target.value as ArticleMeta["difficulty"],
                      })
                    }
                    className="w-full rounded-md border px-2.5 py-1.5 text-sm"
                    style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
                  >
                    <option value="Cơ bản">Cơ bản</option>
                    <option value="Trung bình">Trung bình</option>
                    <option value="Nâng cao">Nâng cao</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="meta-tools-used" className="block text-xs font-semibold mb-1">
                    Công cụ sử dụng (cách nhau dấu phẩy)
                  </label>
                  <input
                    id="meta-tools-used"
                    type="text"
                    value={(meta.toolsUsed || []).join(", ")}
                    onChange={(e) =>
                      setMeta({
                        ...meta,
                        toolsUsed: e.target.value
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    placeholder="Docker, FFmpeg, yt-dlp, CapCut..."
                    className="w-full rounded-md border px-2.5 py-1.5 text-xs"
                    style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
                  />
                </div>
                <div>
                  <label htmlFor="meta-fname" className="block text-xs font-semibold mb-1">
                    Tên tệp cấu hình / prompt đính kèm (tùy chọn)
                  </label>
                  <input
                    id="meta-fname"
                    type="text"
                    value={meta.downloadFilename || ""}
                    onChange={(e) => setMeta({ ...meta, downloadFilename: e.target.value })}
                    placeholder="vd: workflow-shorts.sh hoặc prompt.md"
                    className="w-full rounded-md border px-2.5 py-1.5 text-xs font-mono"
                    style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
                  />
                </div>
                <div>
                  <label htmlFor="meta-fcontent" className="block text-xs font-semibold mb-1">
                    Nội dung tệp tải về
                  </label>
                  <textarea
                    id="meta-fcontent"
                    rows={4}
                    value={meta.downloadContent || ""}
                    onChange={(e) => setMeta({ ...meta, downloadContent: e.target.value })}
                    placeholder="Dán prompt mẫu hoặc script để người đọc bấm tải về ngay..."
                    className="w-full rounded-md border px-2.5 py-1.5 text-xs font-mono"
                    style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
                  />
                </div>
              </>
            )}

            {section === "wiki" && (
              <>
                <div>
                  <label htmlFor="meta-symptoms" className="block text-xs font-semibold mb-1">
                    Triệu chứng lỗi
                  </label>
                  <textarea
                    id="meta-symptoms"
                    rows={2}
                    value={meta.symptoms || ""}
                    onChange={(e) => setMeta({ ...meta, symptoms: e.target.value })}
                    placeholder="Mô tả biểu hiện giúp người tìm kiếm nhận ra đúng lỗi..."
                    className="w-full rounded-md border px-2.5 py-1.5 text-xs"
                    style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
                  />
                </div>
                <div>
                  <label htmlFor="meta-fixtime" className="block text-xs font-semibold mb-1">
                    Thời gian xử lý dự kiến
                  </label>
                  <input
                    id="meta-fixtime"
                    type="text"
                    value={meta.fixMinutes || ""}
                    onChange={(e) => setMeta({ ...meta, fixMinutes: e.target.value })}
                    placeholder="VD: 3 phút"
                    className="w-full rounded-md border px-2.5 py-1.5 text-sm"
                    style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
                  />
                </div>
              </>
            )}

            <div
              className="rounded border p-2.5 text-xs flex items-start gap-2"
              style={{
                backgroundColor: "var(--bg-subtle)",
                borderColor: "var(--border-line)",
                color: "var(--text-muted)",
              }}
            >
              <UploadCloud className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Ảnh tải lên trong trình soạn thảo được lưu vĩnh viễn tại máy chủ riêng và không bị
                mất khi nâng cấp website.
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
