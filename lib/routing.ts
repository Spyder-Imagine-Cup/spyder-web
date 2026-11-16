type OriginRequest = Pick<Request, "url" | "headers">;

export function getAppOrigin(request: OriginRequest, options: { appUrl?: string; trustProxy?: boolean } = {}) {
  const override = options.appUrl?.trim();
  const url = new URL(override || request.url);
  if (!override) {
    // Use the browser's host rather than a framework's internal server address.
    // On Vercel, trust its original public host/protocol for custom domains.
    const host = (options.trustProxy ? request.headers.get("x-forwarded-host") : null) || request.headers.get("host");
    const protocol = options.trustProxy ? request.headers.get("x-forwarded-proto") : null;
    if (host) {
      url.port = "";
      url.host = host;
    }
    if (protocol === "http" || protocol === "https") url.protocol = `${protocol}:`;
  }
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) {
    throw new Error("Application origin must be an HTTP(S) URL without credentials");
  }
  return url.origin;
}

export function safeReturnTo(value: string | null) {
  // Keep app navigation relative; reject external URLs, protocol-relative URLs,
  // backslashes, and control characters that browsers may normalize into URLs.
  if (!value || !/^\/(?!\/)/.test(value) || /[\\\s]/.test(value) || [...value].some(character => character.charCodeAt(0) < 32 || character.charCodeAt(0) === 127)) return "/home";
  return value.split("#", 1)[0];
}
