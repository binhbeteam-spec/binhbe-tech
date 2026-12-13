import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, ShoppingBag } from "lucide-react";
import { getArticleBySlug, incrementArticleViews } from "@/lib/db";
import { CopyShareButton } from "@/components/CopyShareButton";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article || article.section !== "lab" || article.status !== "published") {
    return { title: "Không tìm thấy bài đánh giá" };
  }
  return {
    title: article.title,
    description: article.summary,
    openGraph: {
      title: article.title,
      description: article.summary,
      type: "article",
    },
  };
}

export default async function LabDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);

  if (!article || article.section !== "lab" || article.status !== "published") {
    notFound();
  }

  incrementArticleViews(article.id);

  const reviewSchema = {
    "@context": "https://schema.org",
    "@type": "Review",
    itemReviewed: {
      "@type": "Product",
      name: article.meta.productName || article.title,
    },
    author: {
      "@type": "Person",
      name: article.author_name,
    },
    reviewBody: article.summary,
    ...(typeof article.meta.scoreOverall === "number"
      ? {
          reviewRating: {
            "@type": "Rating",
            ratingValue: article.meta.scoreOverall,
            bestRating: 10,
            worstRating: 1,
          },
        }
      : {}),
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(reviewSchema) }}
      />

      <nav className="text-xs flex flex-wrap items-center gap-1.5" style={{ color: "var(--text-soft)" }}>
        <Link href="/" className="hover:underline">
          Trang chủ
        </Link>
        <span>/</span>
        <Link href="/lab" className="hover:underline">
          Tech Lab
        </Link>
        <span>/</span>
        <span>{article.category}</span>
      </nav>

      {/* Tiêu đề & Minh bạch tài trợ */}
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            className="rounded border px-2 py-0.5 font-semibold"
            style={{ backgroundColor: "var(--bg-subtle)", borderColor: "var(--border-line)" }}
          >
            {article.category}
          </span>
          {article.meta.sponsored && (
            <span className="rounded border border-amber-300 bg-amber-50 text-amber-900 px-2 py-0.5 font-semibold">
              {article.meta.sponsorNote || "Có sản phẩm tài trợ / mượn đánh giá"}
            </span>
          )}
          <span className="font-mono" style={{ color: "var(--text-soft)" }}>
            Tác giả: {article.author_name} · Lượt đọc: {article.views + 1}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-snug">
          {article.title}
        </h1>
        <p className="text-base leading-relaxed" style={{ color: "var(--text-muted)" }}>
          {article.summary}
        </p>
      </header>

      {/* Tóm tắt 30 giây: Điểm số + Ai nên mua / Ai nên bỏ qua */}
      <section
        className="rounded-lg border p-5 space-y-5"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-strong)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4" style={{ borderColor: "var(--border-line)" }}>
          <div>
            <div className="text-xs font-semibold" style={{ color: "var(--text-soft)" }}>
              Sản phẩm kiểm chứng
            </div>
            <div className="font-bold text-lg">{article.meta.productName || article.title}</div>
            {article.meta.priceRange && (
              <div className="text-xs font-mono mt-0.5" style={{ color: "var(--text-muted)" }}>
                Tầm giá tham khảo: {article.meta.priceRange}
              </div>
            )}
          </div>

          {typeof article.meta.scoreOverall === "number" && (
            <div
              className="rounded-md border px-4 py-2 text-center"
              style={{
                backgroundColor: "var(--brand-tint)",
                borderColor: "var(--brand-primary)",
              }}
            >
              <div className="font-mono text-2xl font-bold tabular-nums" style={{ color: "var(--brand-primary)" }}>
                {article.meta.scoreOverall.toFixed(1)}
              </div>
              <div className="text-[11px] font-semibold" style={{ color: "var(--text-muted)" }}>
                Điểm thực chiến / 10
              </div>
            </div>
          )}
        </div>

        {(article.meta.goodFor || article.meta.skipIf) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            {article.meta.goodFor && (
              <div className="rounded-md border p-3.5" style={{ borderColor: "#bbf7d0", backgroundColor: "#f0fdf4", color: "#14532d" }}>
                <div className="font-bold mb-1">Ai nên mua</div>
                <p className="leading-relaxed">{article.meta.goodFor}</p>
              </div>
            )}
            {article.meta.skipIf && (
              <div className="rounded-md border p-3.5" style={{ borderColor: "#fecaca", backgroundColor: "#fef2f2", color: "#7f1d1d" }}>
                <div className="font-bold mb-1">Điểm chưa ổn / Ai nên bỏ qua</div>
                <p className="leading-relaxed">{article.meta.skipIf}</p>
              </div>
            )}
          </div>
        )}

        {article.meta.scores && article.meta.scores.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {article.meta.scores.map((s) => (
              <div
                key={s.label}
                className="rounded border p-2.5 flex items-center justify-between gap-2 text-xs"
                style={{ borderColor: "var(--border-line)", backgroundColor: "var(--bg-canvas)" }}
              >
                <span className="font-medium">{s.label}</span>
                <span className="font-mono font-bold tabular-nums">{s.score.toFixed(1)}/10</span>
              </div>
            ))}
          </div>
        )}

        {/* Hai nút hành động hệ sinh thái minh bạch */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <a
            href={article.meta.dealUrl || "https://binhbecay.com/san-deal"}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-sm font-semibold text-white"
            style={{ backgroundColor: "var(--brand-primary)" }}
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            <span>Săn mã giảm giá Shopee</span>
          </a>
          <a
            href={article.meta.shopUrl || "https://hndshop.vn"}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border px-4 py-2 text-sm font-semibold"
            style={{ borderColor: "var(--border-strong)" }}
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>Mua chính hãng tại HND Shop</span>
          </a>
          <CopyShareButton label="Sao chép link chia sẻ" />
        </div>
      </section>

      {/* Bảng thông số kỹ thuật */}
      {article.meta.specs && article.meta.specs.length > 0 && (
        <section
          className="rounded-lg border overflow-hidden"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-line)",
          }}
        >
          <div className="border-b px-5 py-3 font-bold text-sm" style={{ borderColor: "var(--border-line)", backgroundColor: "var(--bg-subtle)" }}>
            Thông số kỹ thuật đo đạc
          </div>
          <div className="divide-y" style={{ borderColor: "var(--border-line)" }}>
            {article.meta.specs.map((row) => (
              <div key={row.label} className="px-5 py-3 grid grid-cols-1 sm:grid-cols-3 gap-1 text-sm">
                <div className="font-semibold" style={{ color: "var(--text-muted)" }}>
                  {row.label}
                </div>
                <div className="sm:col-span-2 font-mono text-[13px]">{row.value}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Nhật ký độ bền theo thời gian */}
      {article.meta.durabilityLogs && article.meta.durabilityLogs.length > 0 && (
        <section
          className="rounded-lg border p-5 space-y-3"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-line)",
          }}
        >
          <h2 className="font-bold text-base">Nhật ký kiểm chứng theo thời gian</h2>
          <div className="space-y-3">
            {article.meta.durabilityLogs.map((log) => (
              <div
                key={log.milestone}
                className="border-l-2 pl-3.5 py-0.5"
                style={{ borderColor: "var(--brand-primary)" }}
              >
                <div className="text-xs font-mono font-bold" style={{ color: "var(--brand-primary)" }}>
                  {log.milestone}
                </div>
                <p className="text-sm mt-0.5">{log.note}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Nội dung chi tiết soạn từ Word Editor */}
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
