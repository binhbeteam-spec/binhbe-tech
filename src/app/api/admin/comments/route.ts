import { NextResponse } from "next/server";
import { getSessionUser, isStaffRole } from "@/lib/auth";
import { deleteArticleComment, listAllComments, updateCommentStatus } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!isStaffRole(user?.role)) {
    return NextResponse.json({ error: "Không có quyền." }, { status: 403 });
  }
  return NextResponse.json({ comments: listAllComments() });
}

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!isStaffRole(user?.role)) {
    return NextResponse.json({ error: "Không có quyền." }, { status: 403 });
  }
  const body = (await request.json()) as { id?: number; status?: "approved" | "hidden" };
  if (!body.id || (body.status !== "approved" && body.status !== "hidden")) {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }
  updateCommentStatus(body.id, body.status);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const user = await getSessionUser();
  if (!isStaffRole(user?.role)) {
    return NextResponse.json({ error: "Không có quyền." }, { status: 403 });
  }
  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "ID không hợp lệ." }, { status: 400 });
  }
  deleteArticleComment(id);
  return NextResponse.json({ ok: true });
}
