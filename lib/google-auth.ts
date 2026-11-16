import "server-only";
import { getAppOrigin } from "./routing";
export { safeReturnTo } from "./routing";

export function applicationOrigin(request: Request) {
  return getAppOrigin(request, { appUrl: process.env.APP_URL, trustProxy: process.env.VERCEL === "1" });
}

export function googleConfig(request: Request) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret || !process.env.AUTH_SECRET) return null;
  const appUrl = applicationOrigin(request);
  return { clientId, clientSecret, appUrl, redirectUri: new URL("/api/auth/google/callback", appUrl).toString() };
}
