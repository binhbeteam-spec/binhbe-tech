import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { listUsers, updateUserRole } from "@/lib/db";
import type { UserRole } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (user?.role !== "admin") {
    return NextResponse.json({ error: "Chỉ admin mới có quyền xem danh sách thành viên." }, { status: 403 });
  }
  return NextResponse.json({ users: listUsers() });
}

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (user?.role !== "admin") {
    return NextResponse.json({ error: "Chỉ admin mới được đổi vai trò." }, { status: 403 });
  }
  const body = (await request.json()) as { userId?: number; role?: UserRole };
  if (!body.userId || !body.role || !["admin", "moderator", "contributor"].includes(body.role)) {
    return NextResponse.json({ error: "Thông tin không hợp lệ." }, { status: 400 });
  }
  if (body.userId === user.id) {
    return NextResponse.json({ error: "Không thể tự hạ quyền tài khoản đang đăng nhập." }, { status: 400 });
  }
  updateUserRole(body.userId, body.role);
  return NextResponse.json({ ok: true });
}
