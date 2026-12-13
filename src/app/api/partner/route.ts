import { NextResponse } from "next/server";
import { getSessionUser, isStaffRole } from "@/lib/auth";
import { createPartnerInquiry, listPartnerInquiries } from "@/lib/db";
import { sendTelegramAlert } from "@/lib/notify";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!isStaffRole(user?.role)) {
    return NextResponse.json({ error: "Không có quyền truy cập." }, { status: 403 });
  }
  return NextResponse.json({ inquiries: listPartnerInquiries() });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      company_name?: string;
      contact_name?: string;
      email?: string;
      budget_range?: string;
      collaboration_type?: string;
      message?: string;
    };

    const company = (body.company_name || "").trim();
    const contact = (body.contact_name || "").trim();
    const email = (body.email || "").trim();
    const message = (body.message || "").trim();

    if (!company || !contact || !email || !message) {
      return NextResponse.json(
        { error: "Vui lòng điền đầy đủ tên nhãn hàng, người liên hệ, email và nội dung đề xuất." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Địa chỉ email chưa đúng định dạng." }, { status: 400 });
    }

    const inquiry = createPartnerInquiry({
      company_name: company,
      contact_name: contact,
      email,
      budget_range: body.budget_range || "Trao đổi trực tiếp",
      collaboration_type: body.collaboration_type || "Review Tech Lab",
      message,
    });

    void sendTelegramAlert(
      `[binhbe.tech] Liên hệ hợp tác mới (/partner):\n- Đơn vị: ${company}\n- Người liên hệ: ${contact} (${email})\n- Hình thức: ${inquiry.collaboration_type}\n- Ngân sách: ${inquiry.budget_range}`
    );

    return NextResponse.json({ inquiry }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gửi đề xuất hợp tác thất bại." }, { status: 500 });
  }
}
