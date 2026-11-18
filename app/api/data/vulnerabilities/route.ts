import { NextRequest, NextResponse } from "next/server";
import { authDenied, getCompanyAccess } from "@/lib/auth";

export async function GET() {
  const access = await getCompanyAccess();
  if (!access) return authDenied();
  return NextResponse.json({ source: "demo", data: access.data.vulnerabilities }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  const access = await getCompanyAccess();
  if (!access) return authDenied();
  try {
    const body = await request.json();
    if (typeof body.query !== "string" || !body.query.trim()) return NextResponse.json({ error: "Search query is required" }, { status: 400 });
    const query = body.query.trim().toLowerCase();
    const data = { ...access.data.vulnerabilities, cves: access.data.vulnerabilities.cves.filter(cve => cve.cve_id.toLowerCase().includes(query) || cve.product.toLowerCase().includes(query)) };
    return NextResponse.json({ source: "demo", message: "Showing registered company data", data }, { headers: { "Cache-Control": "no-store" } });
  } catch { return NextResponse.json({ error: "Invalid request" }, { status: 400 }); }
}
