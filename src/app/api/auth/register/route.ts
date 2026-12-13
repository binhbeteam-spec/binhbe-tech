import { NextResponse } from "next/server";
import { createUserSession, registerContributor } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      username?: string;
      display_name?: string;
      email?: string;
      password?: string;
    };

    const result = registerContributor({
      username: body.username || "",
      display_name: body.display_name || "",
      email: body.email || "",
      password: body.password || "",
    });

    if (result.error || !result.user) {
      return NextResponse.json(
        { error: result.error || "Đăng ký không thành công." },
        { status: 400 }
      );
    }

    await createUserSession(result.user.id);
    return NextResponse.json({ user: result.user }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Lỗi máy chủ khi đăng ký tài khoản." }, { status: 500 });
  }
}
