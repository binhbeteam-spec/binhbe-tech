import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = getDb();
    db.prepare("SELECT 1").get();
    return NextResponse.json({ ok: true, service: "binhbe.tech", db: "ok" });
  } catch {
    return NextResponse.json({ ok: false, error: "Database unavailable" }, { status: 500 });
  }
}
