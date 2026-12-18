import { NextResponse } from "next/server";
import { voteArticleHelpful } from "@/lib/db";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    return NextResponse.json({ error: "ID bài viết không hợp lệ." }, { status: 400 });
  }
  const helpful_votes = voteArticleHelpful(numId);
  if (helpful_votes === null) {
    return NextResponse.json({ error: "Không tìm thấy bài viết." }, { status: 404 });
  }
  return NextResponse.json({ helpful_votes });
}
