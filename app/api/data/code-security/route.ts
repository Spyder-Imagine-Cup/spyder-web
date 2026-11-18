import { NextRequest, NextResponse } from "next/server";
import { authDenied, getCompanyAccess } from "@/lib/auth";

export async function GET() {
  const access = await getCompanyAccess();
  if (!access) return authDenied();
  return NextResponse.json({ source: "demo", data: access.data.codeSecurity }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  const access = await getCompanyAccess();
  if (!access) return authDenied();
  try {
    const body = await request.json();
    if (typeof body.repoUrl !== "string" || !body.repoUrl.trim()) return NextResponse.json({ error: "Repository URL is required" }, { status: 400 });
    const data = access.data.codeSecurity;
    return NextResponse.json({ source: "demo", message: "Showing registered company data", data }, { headers: { "Cache-Control": "no-store" } });
  } catch { return NextResponse.json({ error: "Invalid request" }, { status: 400 }); }
}
