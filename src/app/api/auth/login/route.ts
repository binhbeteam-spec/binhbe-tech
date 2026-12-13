import { NextResponse } from "next/server";
import { authenticateUser, createUserSession } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { username?: string; password?: string };
    const username = (body.username || "").trim();
    const password = body.password || "";

    if (!username || !password) {
      return NextResponse.json(
        { error: "Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu." },
        { status: 400 }
      );
    }

    const user = authenticateUser(username, password);
    if (!user) {
      return NextResponse.json(
        { error: "Tên đăng nhập hoặc mật khẩu không chính xác." },
        { status: 401 }
      );
    }

    await createUserSession(user.id);
    return NextResponse.json({ user });
  } catch {
    return NextResponse.json({ error: "Không thể xử lý yêu cầu đăng nhập." }, { status: 500 });
  }
}
