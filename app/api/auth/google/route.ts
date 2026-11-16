import { createHash, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { cookieOptions, isGoogleAuth, signValue } from "@/lib/auth";
import { applicationOrigin, googleConfig, safeReturnTo } from "@/lib/google-auth";

export async function GET(request: NextRequest) {
  const config = googleConfig(request);
  const returnTo = safeReturnTo(request.nextUrl.searchParams.get("returnTo"));
  if (!isGoogleAuth() || !config) {
    const target = new URL(returnTo, applicationOrigin(request));
    target.searchParams.set("authError", "Google sign-in is not configured");
    return NextResponse.redirect(target);
  }
  const state = randomBytes(32).toString("hex");
  const verifier = randomBytes(32).toString("base64url");
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: config.clientId, redirect_uri: config.redirectUri,
    response_type: "code", scope: "openid email profile", state,
    prompt: "select_account", code_challenge_method: "S256",
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
  }).toString();
  const response = NextResponse.redirect(url);
  response.cookies.set("spyder_oauth", signValue({ state, verifier, returnTo, exp: Date.now() + 600_000 }), { ...cookieOptions, maxAge: 600 });
  return response;
}
