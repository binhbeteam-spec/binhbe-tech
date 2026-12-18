import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import {
  getArticleBySlug,
  getRelatedArticles,
  incrementArticleViews,
  listArticleComments,
} from "@/lib/db";
import { extractPlainText } from "@/lib/sanitize";
import { CopyShareButton } from "@/components/CopyShareButton";
import {
  ArticleFeedbackAndComments,
  ArticleReadingBar,
  ArticleStickyToc,
} from "@/components/ArticleReadingExperience";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article || article.section !== "wiki" || article.status !== "published") {
    return { title: "Không tìm thấy hướng dẫn" };
  }
  return {
    title: article.title,
    description: article.summary,
  };
}

export default async function WikiDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article || article.section !== "wiki" || article.status !== "published") {
    notFound();
  }

  incrementArticleViews(article.id);
  const currentUser = await getSessionUser();
  const comments = listArticleComments(article.id);
  const related = getRelatedArticles(article.id, "wiki", 3);
  const words = extractPlainText(article.content_html).split(/\s+/).filter(Boolean).length;
  const readMinutes = Math.max(2, Math.round(words / 220));

  const howToSchema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: article.title,
    description: article.summary,
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-6">
      <ArticleReadingBar contentContainerId="wiki-article-body" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }}
      />

      <nav className="text-xs flex flex-wrap items-center gap-1.5" style={{ color: "var(--text-soft)" }}>
        <Link href="/" className="hover:underline">
          Trang chủ
        </Link>
        <span>/</span>
        <Link href="/wiki" className="hover:underline">
          Tech Wiki
        </Link>
        <span>/</span>
        <span>{article.category}</span>
      </nav>

      <header className="space-y-3 max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span
              className="rounded border px-2 py-0.5 font-semibold"
              style={{ backgroundColor: "var(--bg-subtle)", borderColor: "var(--border-line)" }}
            >
              {article.category}
            </span>
            {article.meta.fixMinutes && (
              <span className="font-mono font-semibold" style={{ color: "var(--status-ok)" }}>
                Thời gian xử lý: ~{article.meta.fixMinutes}
              </span>
            )}
            <span className="font-mono" style={{ color: "var(--text-soft)" }}>
              Tác giả: {article.author_name}
            </span>
            <span className="inline-flex items-center gap-1 font-mono" style={{ color: "var(--text-soft)" }}>
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>~{readMinutes} phút đọc</span>
            </span>
          </div>

          <CopyShareButton label="Sao chép link gửi Discord" />
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-snug">
          {article.title}
        </h1>
        <p className="text-base leading-relaxed" style={{ color: "var(--text-muted)" }}>
          {article.summary}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-9 space-y-6 min-w-0">
          {article.meta.symptoms && (
            <div
              className="rounded-lg border p-4 text-sm"
              style={{
                backgroundColor: "var(--bg-subtle)",
                borderColor: "var(--border-strong)",
              }}
            >
              <div className="font-bold mb-1">Biểu hiện nhận biết lỗi</div>
              <p style={{ color: "var(--text-muted)" }}>{article.meta.symptoms}</p>
            </div>
          )}

          <article
            id="wiki-article-body"
            className="rounded-lg border p-6 sm:p-10 article-prose"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-line)" }}
            dangerouslySetInnerHTML={{ __html: article.content_html }}
          />

          <ArticleFeedbackAndComments
            article={article}
            initialComments={comments}
            relatedArticles={related}
            currentUser={currentUser}
          />
        </div>

        <aside className="lg:col-span-3 space-y-4 lg:sticky lg:top-20">
          <ArticleStickyToc contentContainerId="wiki-article-body" />
        </aside>
      </div>
    </div>
  );
}
