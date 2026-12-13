import { NextResponse } from "next/server";
import { getSessionUser, isStaffRole } from "@/lib/auth";
import { createSetupItem, deleteSetupItem, listSetupItems } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ items: listSetupItems() });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!isStaffRole(user?.role)) {
    return NextResponse.json({ error: "Chỉ quản trị viên mới được sửa danh sách đồ nghề." }, { status: 403 });
  }

  try {
    const body = (await request.json()) as {
      zone?: string;
      name?: string;
      role_desc?: string;
      specs_summary?: string;
      price_label?: string;
      deal_url?: string;
      shop_url?: string;
      note?: string;
      sort_order?: number;
    };

    if (!body.name?.trim() || !body.zone?.trim()) {
      return NextResponse.json({ error: "Cần nhập khu vực và tên thiết bị." }, { status: 400 });
    }

    const item = createSetupItem({
      zone: body.zone.trim(),
      name: body.name.trim(),
      role_desc: (body.role_desc || "").trim(),
      specs_summary: (body.specs_summary || "").trim(),
      price_label: (body.price_label || "").trim(),
      deal_url: (body.deal_url || "https://binhbecay.com/san-deal").trim(),
      shop_url: (body.shop_url || "https://hndshop.vn").trim(),
      note: (body.note || "").trim(),
      sort_order: Number(body.sort_order) || 10,
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Không thể thêm thiết bị." }, { status: 500 });
  }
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
  deleteSetupItem(id);
  return NextResponse.json({ ok: true });
}
