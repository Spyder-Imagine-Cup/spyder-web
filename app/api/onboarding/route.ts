import { NextResponse } from "next/server";
import { authDenied, getCompanyAccess } from "@/lib/auth";

export async function POST() {
  if (!await getCompanyAccess()) return authDenied();
  return NextResponse.json({ success: true, message: "Company is already configured" });
}
