import { NextResponse } from "next/server";
import { getCompanyAccess, isGoogleAuth } from "@/lib/auth";

export async function GET() {
  const access = await getCompanyAccess();
  return NextResponse.json({ session: access?.session ?? null, authMode: isGoogleAuth() ? "google" : "demo" }, { headers: { "Cache-Control": "no-store" } });
}
