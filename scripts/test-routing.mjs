import { test } from "node:test";
import assert from "node:assert/strict";
import { getAppOrigin, safeReturnTo } from "../lib/routing.ts";

test("origin follows the current deployment or custom domain", () => {
  for (const origin of ["https://spyder.vercel.app", "https://preview-123.vercel.app", "https://security.example.com"]) {
    const request = new Request(`${origin}/api/auth/google`);
    assert.equal(getAppOrigin(request), origin);
    assert.equal(new URL("/api/auth/google/callback", getAppOrigin(request)).href, `${origin}/api/auth/google/callback`);
  }
});

test("Vercel forwarded headers preserve the public HTTPS domain", () => {
  const request = new Request("http://internal-server:3000/api/auth/google", { headers: { "x-forwarded-host": "security.example.com", "x-forwarded-proto": "https" } });
  assert.equal(getAppOrigin(request, { trustProxy: true }), "https://security.example.com");
  assert.equal(getAppOrigin(request), "http://internal-server:3000");
  request.headers.set("x-forwarded-host", "security.example.com:8443");
  assert.equal(getAppOrigin(request, { trustProxy: true }), "https://security.example.com:8443");
});

test("Host header takes precedence over an internal framework address", () => {
  const request = new Request("http://internal-server:3000/api/auth/google", { headers: { host: "security.example.com:8080", "x-forwarded-host": "untrusted.example.com" } });
  assert.equal(getAppOrigin(request), "http://security.example.com:8080");
});

test("optional configured origin takes precedence and strips paths", () => {
  const request = new Request("https://preview-123.vercel.app/api/auth/google");
  assert.equal(getAppOrigin(request, { appUrl: " https://security.example.com/ignored " }), "https://security.example.com");
  assert.equal(getAppOrigin(request, { appUrl: "  " }), "https://preview-123.vercel.app");
  assert.throws(() => getAppOrigin(request, { appUrl: "file:///tmp/site" }));
  assert.throws(() => getAppOrigin(request, { appUrl: "https://user:password@security.example.com" }));
});

test("return paths remain relative and preserve queries", () => {
  assert.equal(safeReturnTo("/vulnerabilities?filter=critical"), "/vulnerabilities?filter=critical");
  assert.equal(safeReturnTo("/profile#contacts"), "/profile");
  assert.equal(safeReturnTo("/"), "/");
  for (const value of [null, "", "https://outside.example", "//outside.example", "/\\outside.example", "/\n/outside.example", "/\t/outside.example", "javascript:alert(1)"]) assert.equal(safeReturnTo(value), "/home");
});
