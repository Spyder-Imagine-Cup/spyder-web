import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getRegisteredCompany } from "./company-data";

export const SESSION_COOKIE = "spyder_session";
export const AUTH_ERROR = "Company not registered";
export const isGoogleAuth = () => process.env.AUTH_MODE === "google";
const SESSION_SECONDS = 60 * 60 * 24 * 7;

function sessionSecret() {
  if (process.env.AUTH_SECRET) return process.env.AUTH_SECRET;
  if (isGoogleAuth()) throw new Error("Set AUTH_SECRET before enabling Google authentication");
  const runtime = globalThis as typeof globalThis & { spyderDemoSecret?: string };
  return runtime.spyderDemoSecret ??= randomBytes(32).toString("hex");
}

export function signValue(value: unknown) {
  const payload = Buffer.from(JSON.stringify(value)).toString("base64url");
  return `${payload}.${createHmac("sha256", sessionSecret()).update(payload).digest("base64url")}`;
}

export function readSignedValue<T>(value: string | undefined): T | null {
  if (!value) return null;
  try {
    const [payload, signature, extra] = value.split(".");
    if (!payload || !signature || extra) return null;
    const actual = Buffer.from(signature, "base64url");
    const expected = createHmac("sha256", sessionSecret()).update(payload).digest();
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as T;
  } catch { return null; }
}

export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

export function setSession(response: NextResponse, email: string) {
  response.cookies.set(SESSION_COOKIE, signValue({ email, mode: isGoogleAuth() ? "google" : "demo", exp: Date.now() + SESSION_SECONDS * 1000 }), {
    ...cookieOptions, maxAge: SESSION_SECONDS,
  });
  return response;
}

export function authDenied(error = "Please sign in to continue") {
  const response = NextResponse.json({ error }, { status: 401 });
  response.cookies.set(SESSION_COOKIE, "", { ...cookieOptions, maxAge: 0 });
  return response;
}

export async function getCompanyAccess() {
  const jar = await cookies();
  return resolveCompanyAccess(jar.get(SESSION_COOKIE)?.value);
}

export async function resolveCompanyAccess(token: string | undefined) {
  const payload = readSignedValue<{ email: string; mode: string; exp: number }>(token);
  if (!payload || typeof payload.email !== "string" || typeof payload.exp !== "number" || payload.exp <= Date.now() || payload.mode !== (isGoogleAuth() ? "google" : "demo")) return null;
  // Re-read the allowlist so removing an email revokes existing sessions as well.
  const data = await getRegisteredCompany(payload.email);
  if (!data) return null;
  return { session: { email: payload.email, companyId: data.id, companyName: data.company.name }, data };
}
