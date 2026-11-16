import { NextRequest, NextResponse } from "next/server";
import { resolveCompanyAccess, SESSION_COOKIE } from "@/lib/auth";

// Layouts are reused during App Router navigation. Check the incoming cookie on
// each page request too, including prefetches, before returning dashboard content.
export async function proxy(request: NextRequest) {
  const access = await resolveCompanyAccess(request.cookies.get(SESSION_COOKIE)?.value);
  if (!access) {
    const target = request.nextUrl.clone();
    target.pathname = "/not-registered";
    const response = NextResponse.rewrite(target);
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/home/:path*", "/attack-surface/:path*", "/vulnerabilities/:path*", "/incidents/:path*", "/code-security/:path*", "/firewall/:path*", "/audits/:path*", "/notifications/:path*", "/profile/:path*", "/settings/:path*"],
};
