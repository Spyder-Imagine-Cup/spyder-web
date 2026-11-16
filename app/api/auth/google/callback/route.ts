import { NextRequest, NextResponse } from "next/server";
import { AUTH_ERROR, cookieOptions, isGoogleAuth, readSignedValue, SESSION_COOKIE, setSession } from "@/lib/auth";
import { getRegisteredCompany } from "@/lib/company-data";
import { applicationOrigin, googleConfig, safeReturnTo } from "@/lib/google-auth";

export async function GET(request: NextRequest) {
  const transaction = readSignedValue<{ state: string; verifier: string; returnTo: string; exp: number }>(request.cookies.get("spyder_oauth")?.value);
  const config = googleConfig(request);
  const target = new URL(safeReturnTo(transaction?.returnTo ?? null), config?.appUrl ?? applicationOrigin(request));
  function fail(error = "Google sign-in failed. Please try again.") {
    target.searchParams.set("authError", error);
    const response = NextResponse.redirect(target);
    response.cookies.set("spyder_oauth", "", { ...cookieOptions, maxAge: 0 });
    response.cookies.set(SESSION_COOKIE, "", { ...cookieOptions, maxAge: 0 });
    return response;
  }
  if (!isGoogleAuth() || !config || !transaction || transaction.exp <= Date.now() || transaction.state !== request.nextUrl.searchParams.get("state")) return fail();
  const code = request.nextUrl.searchParams.get("code");
  if (!code || request.nextUrl.searchParams.has("error")) return fail();
  try {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST", cache: "no-store", signal: AbortSignal.timeout(15_000),
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ code, client_id: config.clientId, client_secret: config.clientSecret, redirect_uri: config.redirectUri, grant_type: "authorization_code", code_verifier: transaction.verifier }),
    });
    if (!tokenResponse.ok) return fail();
    const token = await tokenResponse.json();
    if (typeof token.access_token !== "string") return fail();
    const userResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: `Bearer ${token.access_token}` }, cache: "no-store", signal: AbortSignal.timeout(15_000),
    });
    if (!userResponse.ok) return fail();
    const user = await userResponse.json();
    if (user.email_verified !== true || typeof user.email !== "string") return fail();
    const email = user.email.trim().toLowerCase();
    if (!await getRegisteredCompany(email)) return fail(AUTH_ERROR);
    const response = setSession(NextResponse.redirect(target), email);
    response.cookies.set("spyder_oauth", "", { ...cookieOptions, maxAge: 0 });
    return response;
  } catch { return fail("Google sign-in failed. Please try again."); }
}
