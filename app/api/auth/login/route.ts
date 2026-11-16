import { NextRequest, NextResponse } from "next/server";
import { AUTH_ERROR, authDenied, isGoogleAuth, setSession } from "@/lib/auth";
import { getRegisteredCompany } from "@/lib/company-data";

export async function POST(request: NextRequest) {
  if (isGoogleAuth()) return NextResponse.json({ error: "Use Continue with Google to sign in" }, { status: 403 });
  try {
    const body = await request.json();
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });
    const company = await getRegisteredCompany(email);
    if (!company) return authDenied(AUTH_ERROR);
    return setSession(NextResponse.json({ userId: email, onboardingCompleted: true, email, companyId: company.id, companyName: company.company.name }), email);
  } catch {
    return NextResponse.json({ error: "Unable to sign in. Please try again." }, { status: 400 });
  }
}
