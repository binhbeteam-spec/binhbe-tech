"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, BookmarkCheck, ListTree, MessageSquare, Send, ThumbsUp } from "lucide-react";
import type { ArticleCommentRecord, ArticleRecord, ArticleSection, UserRecord } from "@/lib/types";

interface TocItem {
  id: string;
  text: string;
  level: number;
}

export interface SavedBookmark {
  id: number;
  slug: string;
  section: ArticleSection;
  title: string;
  category: string;
  savedAt: string;
}

const BOOKMARK_KEY = "binhbe_saved_articles_v1";
const VOTED_KEY = "binhbe_voted_articles_v1";

export function ArticleReadingBar({
  contentContainerId,
}: {
  contentContainerId: string;
}) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const el = document.getElementById(contentContainerId);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, el.offsetHeight - window.innerHeight * 0.45);
      const passed = Math.max(0, -rect.top + 80);
      setProgress(Math.min(100, Math.round((passed / total) * 100)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [contentContainerId]);

  return (
    <div
      className="fixed top-14 left-0 right-0 z-30 h-0.5 pointer-events-none"
      style={{ backgroundColor: "transparent" }}
      aria-hidden="true"
    >
      <div
        className="h-full transition-[width] duration-75"
        style={{
          width: `${progress}%`,
          backgroundColor: "var(--brand-primary)",
        }}
      />
    </div>
  );
}

export function ArticleStickyToc({ contentContainerId }: { contentContainerId: string }) {
  const [items, setItems] = useState<TocItem[]>([]);
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    const container = document.getElementById(contentContainerId);
    if (!container) return;

    // 1. Gắn ID cho toàn bộ H2/H3 và gom mục lục
    const headings = Array.from(container.querySelectorAll("h2, h3"));
    const parsed: TocItem[] = [];
    headings.forEach((h, idx) => {
      const text = (h.textContent || "").trim();
      if (!text) return;
      const id = h.id || `muc-${idx + 1}`;
      h.id = id;
      (h as HTMLElement).style.scrollMarginTop = "80px";
      parsed.push({ id, text, level: h.tagName === "H3" ? 3 : 2 });
    });

    // 2. Gắn nút Copy tự động lên mọi khối <pre><code>
    const preBlocks = Array.from(container.querySelectorAll("pre"));
    preBlocks.forEach((pre) => {
      if (pre.dataset.copyEnhanced === "1") return;
      pre.dataset.copyEnhanced = "1";
      pre.style.position = "relative";
      pre.style.paddingTop = "2.25rem";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = "Sao chép lệnh";
      btn.className =
        "absolute top-2 right-2 rounded border border-slate-600 bg-slate-800 px-2.5 py-1 text-[11px] font-sans font-semibold text-slate-200 hover:bg-slate-700 cursor-pointer";
      btn.addEventListener("click", async () => {
        const codeText = pre.querySelector("code")?.textContent || pre.textContent || "";
        try {
          await navigator.clipboard.writeText(codeText.trim());
          btn.textContent = "Đã sao chép";
          window.setTimeout(() => {
            btn.textContent = "Sao chép lệnh";
          }, 1800);
        } catch {
          btn.textContent = "Chọn tay Ctrl+C";
        }
      });
      pre.appendChild(btn);
    });

    const timer = window.setTimeout(() => setItems(parsed), 0);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
            break;
          }
        }
      },
      { rootMargin: "-80px 0px -65% 0px", threshold: 0.1 }
    );
    headings.forEach((h) => observer.observe(h));

    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [contentContainerId]);

  if (items.length === 0) return null;

  return (
    <nav
      aria-label="Mục lục bài viết"
      className="rounded-lg border p-4 space-y-2.5"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-line)",
      }}
    >
      <div className="flex items-center gap-1.5 text-xs font-bold" style={{ color: "var(--text-main)" }}>
        <ListTree className="h-3.5 w-3.5" style={{ color: "var(--brand-primary)" }} aria-hidden="true" />
        <span>Mục lục nhanh</span>
      </div>
      <ul className="space-y-1.5 text-xs">
        {items.map((item) => {
          const active = activeId === item.id;
          return (
            <li key={item.id} className={item.level === 3 ? "pl-3" : ""}>
              <a
                href={`#${item.id}`}
                className="block py-0.5 leading-snug hover:underline"
                style={{
                  color: active ? "var(--brand-primary)" : "var(--text-muted)",
                  fontWeight: active ? 700 : 400,
                }}
              >
                {item.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function ArticleFeedbackAndComments({
  article,
  initialComments,
  relatedArticles,
  currentUser,
}: {
  article: ArticleRecord;
  initialComments: ArticleCommentRecord[];
  relatedArticles: ArticleRecord[];
  currentUser: UserRecord | null;
}) {
  const [votes, setVotes] = useState(article.helpful_votes);
  const [hasVoted, setHasVoted] = useState(false);
  const [voting, setVoting] = useState(false);
  const [saved, setSaved] = useState(false);

  const [comments, setComments] = useState<ArticleCommentRecord[]>(initialComments);
  const [authorName, setAuthorName] = useState(currentUser?.display_name || "");
  const [commentText, setCommentText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);
  const [commentSuccess, setCommentSuccess] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const votedList = JSON.parse(localStorage.getItem(VOTED_KEY) || "[]") as number[];
        if (votedList.includes(article.id)) setHasVoted(true);

        const bookmarks = JSON.parse(localStorage.getItem(BOOKMARK_KEY) || "[]") as SavedBookmark[];
        if (bookmarks.some((b) => b.id === article.id)) setSaved(true);
      } catch {
        // Bỏ qua
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [article.id]);

  const handleVote = async () => {
    if (hasVoted || voting) return;
    setVoting(true);
    try {
      const res = await fetch(`/api/articles/${article.id}/vote`, { method: "POST" });
      const data = (await res.json()) as { helpful_votes?: number };
      if (res.ok && typeof data.helpful_votes === "number") {
        setVotes(data.helpful_votes);
        setHasVoted(true);
        try {
          const prev = JSON.parse(localStorage.getItem(VOTED_KEY) || "[]") as number[];
          localStorage.setItem(VOTED_KEY, JSON.stringify([...new Set([...prev, article.id])]));
        } catch {
          // Bỏ qua
        }
      }
    } finally {
      setVoting(false);
    }
  };

  const handleToggleBookmark = () => {
    try {
      const prev = JSON.parse(localStorage.getItem(BOOKMARK_KEY) || "[]") as SavedBookmark[];
      if (prev.some((b) => b.id === article.id)) {
        localStorage.setItem(
          BOOKMARK_KEY,
          JSON.stringify(prev.filter((b) => b.id !== article.id))
        );
        setSaved(false);
      } else {
        const next: SavedBookmark = {
          id: article.id,
          slug: article.slug,
          section: article.section,
          title: article.title,
          category: article.category,
          savedAt: new Date().toISOString(),
        };
        localStorage.setItem(BOOKMARK_KEY, JSON.stringify([next, ...prev].slice(0, 50)));
        setSaved(true);
      }
    } catch {
      // Bỏ qua
    }
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    setCommentError(null);
    setCommentSuccess(false);
    setSubmitting(true);
    try {
      const res = await fetch(`/api/articles/${article.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author_name: authorName,
          content: commentText,
        }),
      });
      const data = (await res.json()) as { comment?: ArticleCommentRecord; error?: string };
      if (!res.ok || !data.comment) {
        setCommentError(data.error || "Không gửi được bình luận.");
        return;
      }
      setComments((prev) => [data.comment!, ...prev]);
      setCommentText("");
      setCommentSuccess(true);
    } catch {
      setCommentError("Lỗi kết nối khi gửi bình luận.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Thanh tương tác cuối bài: Đánh giá hữu ích & Lưu đọc sau */}
      <div
        className="rounded-lg border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
      >
        <div className="text-sm font-medium">
          Bài viết này có giải quyết đúng vấn đề của bạn không?
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={hasVoted || voting}
            onClick={handleVote}
            className="inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors disabled:opacity-80"
            style={{
              backgroundColor: hasVoted ? "var(--brand-tint)" : "var(--bg-surface)",
              borderColor: hasVoted ? "var(--brand-primary)" : "var(--border-strong)",
              color: hasVoted ? "var(--brand-primary)" : "var(--text-main)",
            }}
          >
            <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {hasVoted ? "Đã đánh giá hữu ích" : "Bài viết hữu ích"} ({votes})
            </span>
          </button>

          <button
            type="button"
            onClick={handleToggleBookmark}
            className="inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors"
            style={{
              backgroundColor: saved ? "var(--brand-tint)" : "var(--bg-surface)",
              borderColor: saved ? "var(--brand-primary)" : "var(--border-strong)",
              color: saved ? "var(--brand-primary)" : "var(--text-main)",
            }}
          >
            {saved ? (
              <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{saved ? "Đã lưu đọc sau" : "Lưu bài viết"}</span>
          </button>
        </div>
      </div>

      {/* Thảo luận kỹ thuật */}
      <section
        className="rounded-lg border p-5 space-y-5"
        style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
      >
        <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: "var(--border-line)" }}>
          <h2 className="font-bold text-base flex items-center gap-2">
            <MessageSquare className="h-4 w-4" style={{ color: "var(--brand-primary)" }} aria-hidden="true" />
            <span>Thảo luận &amp; Hỏi đáp kỹ thuật ({comments.length})</span>
          </h2>
        </div>

        <form onSubmit={handlePostComment} className="space-y-3">
          {!currentUser && (
            <div>
              <label htmlFor="cmt-author" className="block text-xs font-semibold mb-1">
                Tên hiển thị của bạn *
              </label>
              <input
                id="cmt-author"
                type="text"
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="VD: Minh FCO hoặc nickname Discord"
                className="w-full sm:w-80 rounded-md border px-3 py-2 text-sm"
                style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
              />
            </div>
          )}

          <div>
            <label htmlFor="cmt-body" className="block text-xs font-semibold mb-1">
              {currentUser
                ? `Bình luận với tư cách ${currentUser.display_name}`
                : "Nội dung câu hỏi hoặc kinh nghiệm thực tế của bạn *"}
            </label>
            <textarea
              id="cmt-body"
              rows={3}
              required
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Chia sẻ cấu hình bạn đang dùng, lỗi gặp phải hoặc kết quả đo thực tế..."
              className="w-full rounded-md border px-3 py-2 text-sm"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
            />
          </div>

          {commentError && (
            <div role="alert" className="text-xs font-semibold" style={{ color: "var(--status-err)" }}>
              {commentError}
            </div>
          )}
          {commentSuccess && (
            <div role="status" className="text-xs font-semibold" style={{ color: "var(--status-ok)" }}>
              Đã đăng bình luận thành công.
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
            style={{ backgroundColor: "var(--brand-primary)" }}
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{submitting ? "Đang gửi..." : "Gửi bình luận"}</span>
          </button>
        </form>

        {comments.length === 0 ? (
          <p className="text-sm pt-2" style={{ color: "var(--text-muted)" }}>
            Chưa có bình luận nào. Bạn có thể đặt câu hỏi hoặc bổ sung trải nghiệm thực tế ở phía trên.
          </p>
        ) : (
          <div className="divide-y pt-2" style={{ borderColor: "var(--border-line)" }}>
            {comments.map((c) => (
              <div key={c.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-bold">{c.author_name}</span>
                  {(c.author_role === "admin" || c.author_role === "moderator") && (
                    <span
                      className="rounded px-1.5 py-0.5 text-[10px] font-semibold text-white"
                      style={{ backgroundColor: "var(--brand-primary)" }}
                    >
                      Quản trị viên
                    </span>
                  )}
                  <span className="font-mono" style={{ color: "var(--text-soft)" }}>
                    {c.created_at}
                  </span>
                </div>
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{c.content}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Bài viết liên quan */}
      {relatedArticles.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-bold text-base">Đọc tiếp nội dung liên quan</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {relatedArticles.map((rel) => (
              <Link
                key={rel.id}
                href={`/${rel.section}/${rel.slug}`}
                className="rounded-lg border p-4 space-y-1.5 hover:underline block"
                style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
              >
                <div className="text-[11px] font-mono" style={{ color: "var(--brand-primary)" }}>
                  /{rel.section} · {rel.category}
                </div>
                <div className="font-bold text-sm leading-snug">{rel.title}</div>
                <p className="text-xs line-clamp-2" style={{ color: "var(--text-muted)" }}>
                  {rel.summary}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
