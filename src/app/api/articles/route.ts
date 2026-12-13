import { NextResponse } from "next/server";
import { getSessionUser, isStaffRole } from "@/lib/auth";
import { createArticle, listArticles } from "@/lib/db";
import { sendTelegramAlert } from "@/lib/notify";
import { extractPlainText } from "@/lib/sanitize";
import type { ArticleMeta, ArticleSection, ArticleStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

const VALID_SECTIONS = new Set<ArticleSection>(["lab", "ai", "wiki"]);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sectionParam = searchParams.get("section") as ArticleSection | null;
  const statusParam = searchParams.get("status") as ArticleStatus | "all" | null;
  const category = searchParams.get("category") || undefined;
  const search = searchParams.get("q") || undefined;
  const mine = searchParams.get("mine") === "1";

  const user = await getSessionUser();
  const staff = isStaffRole(user?.role);

  let status: ArticleStatus | "all" = "published";
  let authorId: number | undefined;

  if (mine) {
    if (!user) {
      return NextResponse.json({ error: "Bạn cần đăng nhập để xem bài của mình." }, { status: 401 });
    }
    authorId = user.id;
    status = "all";
  } else if (statusParam && statusParam !== "published") {
    if (!staff) {
      return NextResponse.json({ error: "Không có quyền truy cập trạng thái bài này." }, { status: 403 });
    }
    status = statusParam;
  }

  const articles = listArticles({
    section: sectionParam && VALID_SECTIONS.has(sectionParam) ? sectionParam : undefined,
    status,
    category,
    search,
    authorId,
  });

  return NextResponse.json({ articles });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      section?: ArticleSection;
      category?: string;
      title?: string;
      summary?: string;
      content_html?: string;
      cover_image?: string;
      author_name?: string;
      author_contact?: string;
      status?: ArticleStatus;
      tags?: string[];
      meta?: ArticleMeta;
      featured?: boolean;
    };

    const section = body.section;
    if (!section || !VALID_SECTIONS.has(section)) {
      return NextResponse.json(
        { error: "Chuyên mục không hợp lệ (chỉ chấp nhận Tech Lab, AI hoặc Wiki)." },
        { status: 400 }
      );
    }

    const title = (body.title || "").trim();
    if (title.length < 8) {
      return NextResponse.json(
        { error: "Tiêu đề bài viết cần dài tối thiểu 8 ký tự." },
        { status: 400 }
      );
    }

    const contentHtml = body.content_html || "";
    const plain = extractPlainText(contentHtml);
    if (plain.length < 40) {
      return NextResponse.json(
        { error: "Nội dung bài viết còn quá ngắn (cần tối thiểu 40 ký tự)." },
        { status: 400 }
      );
    }

    const user = await getSessionUser();
    const staff = isStaffRole(user?.role);

    let status: ArticleStatus = "pending";
    if (staff && (body.status === "published" || body.status === "draft" || body.status === "pending")) {
      status = body.status;
    } else if (user && body.status === "draft") {
      status = "draft";
    }

    const authorName = user?.display_name || (body.author_name || "").trim() || "Cộng tác viên";
    const summary =
      (body.summary || "").trim() ||
      (plain.length > 180 ? `${plain.slice(0, 177)}...` : plain);

    const article = createArticle({
      section,
      category: (body.category || "").trim() || (section === "lab" ? "Phụ kiện" : section === "ai" ? "Tự động hóa" : "Hướng dẫn"),
      title,
      summary,
      content_html: contentHtml,
      cover_image: body.cover_image,
      author_id: user?.id ?? null,
      author_name: authorName,
      author_contact: body.author_contact,
      status,
      tags: Array.isArray(body.tags) ? body.tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 8) : [],
      meta: body.meta || {},
      featured: staff ? Boolean(body.featured) : false,
    });

    if (status === "pending") {
      void sendTelegramAlert(
        `[binhbe.tech] Bài đóng góp mới chờ duyệt:\n- Tiêu đề: ${article.title}\n- Mục: ${article.section.toUpperCase()}\n- Tác giả: ${article.author_name}`
      );
    }

    return NextResponse.json({ article }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Không thể lưu bài viết lúc này." }, { status: 500 });
  }
}
