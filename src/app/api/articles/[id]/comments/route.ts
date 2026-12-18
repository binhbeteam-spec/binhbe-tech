import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { createArticleComment, getArticleById, listArticleComments } from "@/lib/db";
import { sendTelegramAlert } from "@/lib/notify";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    return NextResponse.json({ error: "ID không hợp lệ." }, { status: 400 });
  }
  return NextResponse.json({ comments: listArticleComments(numId) });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    return NextResponse.json({ error: "ID không hợp lệ." }, { status: 400 });
  }

  const article = getArticleById(numId);
  if (!article || article.status !== "published") {
    return NextResponse.json({ error: "Không tìm thấy bài viết." }, { status: 404 });
  }

  try {
    const body = (await request.json()) as { author_name?: string; content?: string };
    const content = (body.content || "").trim();
    if (content.length < 4 || content.length > 1500) {
      return NextResponse.json(
        { error: "Bình luận cần dài từ 4 đến 1.500 ký tự." },
        { status: 400 }
      );
    }

    const user = await getSessionUser();
    const authorName = user?.display_name || (body.author_name || "").trim();
    if (authorName.length < 2 || authorName.length > 50) {
      return NextResponse.json(
        { error: "Vui lòng nhập tên hiển thị từ 2 đến 50 ký tự." },
        { status: 400 }
      );
    }

    const comment = createArticleComment({
      article_id: numId,
      user_id: user?.id ?? null,
      author_name: authorName,
      author_role: user?.role || "guest",
      content,
    });

    void sendTelegramAlert(
      `[binhbe.tech] Bình luận mới ở "${article.title}":\n- ${authorName}: ${content.slice(0, 180)}`
    );

    return NextResponse.json({ comment }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Không thể gửi bình luận lúc này." }, { status: 500 });
  }
}
