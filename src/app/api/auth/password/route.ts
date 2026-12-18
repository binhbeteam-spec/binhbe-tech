import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { changeUserPassword } from "@/lib/db";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Bạn cần đăng nhập để đổi mật khẩu." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      current_password?: string;
      new_password?: string;
    };
    const res = changeUserPassword(
      user.id,
      body.current_password || "",
      body.new_password || ""
    );
    if (!res.ok) {
      return NextResponse.json({ error: res.error || "Đổi mật khẩu thất bại." }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Không thể xử lý yêu cầu." }, { status: 500 });
  }
}
