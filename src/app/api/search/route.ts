import { NextResponse } from "next/server";
import { searchAllContent } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").slice(0, 100);
  const result = searchAllContent(q);
  return NextResponse.json(result);
}
