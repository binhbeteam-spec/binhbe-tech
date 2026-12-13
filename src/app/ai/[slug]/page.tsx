import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticleBySlug, incrementArticleViews } from "@/lib/db";
import { CopyShareButton } from "@/components/CopyShareButton";
import { DownloadAssetButton } from "@/components/DownloadAssetButton";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article || article.section !== "ai" || article.status !== "published") {
    return { title: "Không tìm thấy quy trình" };
  }
  return {
    title: article.title,
    description: article.summary,
  };
}

export default async function AiDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article || article.section !== "ai" || article.status !== "published") {
    notFound();
  }

  incrementArticleViews(article.id);

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 space-y-6">
      <nav className="text-xs flex flex-wrap items-center gap-1.5" style={{ color: "var(--text-soft)" }}>
        <Link href="/" className="hover:underline">
          Trang chủ
        </Link>
        <span>/</span>
        <Link href="/ai" className="hover:underline">
          AI &amp; Tự động hóa
        </Link>
        <span>/</span>
        <span>{article.category}</span>
      </nav>

      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            className="rounded border px-2 py-0.5 font-semibold"
            style={{ backgroundColor: "var(--bg-subtle)", borderColor: "var(--border-line)" }}
          >
            {article.category}
          </span>
          {article.meta.difficulty && (
            <span className="font-mono" style={{ color: "var(--text-muted)" }}>
              Mức độ: {article.meta.difficulty}
            </span>
          )}
          <span className="font-mono" style={{ color: "var(--text-soft)" }}>
            Tác giả: {article.author_name} · Lượt xem: {article.views + 1}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-snug">
          {article.title}
        </h1>
        <p className="text-base leading-relaxed" style={{ color: "var(--text-muted)" }}>
          {article.summary}
        </p>
      </header>

      {(article.meta.downloadFilename || (article.meta.toolsUsed?.length || 0) > 0) && (
        <section
          className="rounded-lg border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-strong)",
          }}
        >
          <div className="space-y-1">
            <div className="text-xs font-semibold" style={{ color: "var(--text-soft)" }}>
              Công cụ &amp; Tài nguyên đi kèm
            </div>
            {article.meta.toolsUsed && article.meta.toolsUsed.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {article.meta.toolsUsed.map((tool) => (
                  <span
                    key={tool}
                    className="rounded border px-2 py-0.5 text-xs font-mono"
                    style={{ backgroundColor: "var(--bg-subtle)", borderColor: "var(--border-line)" }}
                  >
                    {tool}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {article.meta.downloadFilename && article.meta.downloadContent && (
              <DownloadAssetButton
                filename={article.meta.downloadFilename}
                content={article.meta.downloadContent}
              />
            )}
            <CopyShareButton label="Sao chép link" />
          </div>
        </section>
      )}

      <article
        className="rounded-lg border p-6 sm:p-10 article-prose"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-line)",
        }}
        dangerouslySetInnerHTML={{ __html: article.content_html }}
      />
    </div>
  );
}
