import { NextRequest, NextResponse } from "next/server";
import { authDenied, getCompanyAccess } from "@/lib/auth";

export async function GET() {
  const access = await getCompanyAccess();
  if (!access) return authDenied();
  return NextResponse.json({ source: "demo", data: access.data.attackSurface }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  const access = await getCompanyAccess();
  if (!access) return authDenied();
  try {
    const body = await request.json();
    if (typeof body.domain !== "string" || !body.domain.trim()) return NextResponse.json({ error: "Domain is required" }, { status: 400 });
    const data = access.data.attackSurface;
    return NextResponse.json({ source: "demo", message: "Showing registered company data", data }, { headers: { "Cache-Control": "no-store" } });
  } catch { return NextResponse.json({ error: "Invalid request" }, { status: 400 }); }
}
