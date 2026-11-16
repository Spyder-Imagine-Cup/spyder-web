import { NextResponse } from "next/server";
import { authDenied, getCompanyAccess } from "@/lib/auth";

export async function GET() {
  const access = await getCompanyAccess();
  if (!access) return authDenied();
  return NextResponse.json(access, { headers: { "Cache-Control": "no-store" } });
}
