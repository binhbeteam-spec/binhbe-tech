import { NextResponse } from "next/server";
import { getSessionUser, isStaffRole } from "@/lib/auth";
import { updatePartnerInquiryStatus } from "@/lib/db";
import type { PartnerInquiryRecord } from "@/lib/types";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!isStaffRole(user?.role)) {
    return NextResponse.json({ error: "Không có quyền." }, { status: 403 });
  }
  const { id } = await context.params;
  const numId = Number(id);
  const body = (await request.json()) as { status?: PartnerInquiryRecord["status"] };
  if (!body.status || !["new", "reviewed", "replied"].includes(body.status)) {
    return NextResponse.json({ error: "Trạng thái không hợp lệ." }, { status: 400 });
  }
  updatePartnerInquiryStatus(numId, body.status);
  return NextResponse.json({ ok: true });
}
