import { NextResponse } from "next/server";
import { getSessionUser, isStaffRole } from "@/lib/auth";
import { deleteArticle, getArticleById, updateArticle } from "@/lib/db";
import { extractPlainText } from "@/lib/sanitize";
import type { ArticleMeta, ArticleSection, ArticleStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    return NextResponse.json({ error: "ID bài viết không hợp lệ." }, { status: 400 });
  }

  const article = getArticleById(numId);
  if (!article) {
    return NextResponse.json({ error: "Không tìm thấy bài viết." }, { status: 404 });
  }

  const user = await getSessionUser();
  const isOwner = user && article.author_id === user.id;
  if (article.status !== "published" && !isStaffRole(user?.role) && !isOwner) {
    return NextResponse.json({ error: "Bạn không có quyền xem bài viết này." }, { status: 403 });
  }

  return NextResponse.json({ article });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    return NextResponse.json({ error: "ID bài viết không hợp lệ." }, { status: 400 });
  }

  const existing = getArticleById(numId);
  if (!existing) {
    return NextResponse.json({ error: "Không tìm thấy bài viết." }, { status: 404 });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Vui lòng đăng nhập để chỉnh sửa." }, { status: 401 });
  }

  const staff = isStaffRole(user.role);
  const isOwner = existing.author_id === user.id;
  if (!staff && !isOwner) {
    return NextResponse.json({ error: "Bạn không có quyền chỉnh sửa bài viết này." }, { status: 403 });
  }

  try {
    const body = (await request.json()) as {
      section?: ArticleSection;
      category?: string;
      title?: string;
      summary?: string;
      content_html?: string;
      cover_image?: string;
      author_name?: string;
      status?: ArticleStatus;
      review_note?: string;
      tags?: string[];
      meta?: ArticleMeta;
      featured?: boolean;
    };

    if (body.title !== undefined && body.title.trim().length < 8) {
      return NextResponse.json({ error: "Tiêu đề cần tối thiểu 8 ký tự." }, { status: 400 });
    }
    if (body.content_html !== undefined && extractPlainText(body.content_html).length < 40) {
      return NextResponse.json({ error: "Nội dung cần tối thiểu 40 ký tự." }, { status: 400 });
    }

    let nextStatus = existing.status;
    if (body.status) {
      if (staff) {
        nextStatus = body.status;
      } else if (body.status === "draft" || body.status === "pending") {
        nextStatus = body.status;
      }
    }

    const updated = updateArticle(numId, {
      section: body.section,
      category: body.category,
      title: body.title,
      summary: body.summary,
      content_html: body.content_html,
      cover_image: body.cover_image,
      author_name: staff ? body.author_name : undefined,
      status: nextStatus,
      review_note: staff ? body.review_note : undefined,
      tags: Array.isArray(body.tags)
        ? body.tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 8)
        : undefined,
      meta: body.meta,
      featured: staff ? body.featured : undefined,
      editor_name: user.display_name,
    });

    return NextResponse.json({ article: updated });
  } catch {
    return NextResponse.json({ error: "Không thể cập nhật bài viết." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    return NextResponse.json({ error: "ID bài viết không hợp lệ." }, { status: 400 });
  }

  const existing = getArticleById(numId);
  if (!existing) {
    return NextResponse.json({ error: "Không tìm thấy bài viết." }, { status: 404 });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Vui lòng đăng nhập." }, { status: 401 });
  }

  const staff = isStaffRole(user.role);
  const canDelete = staff || (existing.author_id === user.id && existing.status !== "published");
  if (!canDelete) {
    return NextResponse.json({ error: "Không có quyền xóa bài viết này." }, { status: 403 });
  }

  deleteArticle(numId);
  return NextResponse.json({ ok: true });
}
