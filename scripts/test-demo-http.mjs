// Start npm run dev first. Run: node scripts/test-demo-http.mjs [base URL]
// Uses the three supplied demo emails without changing the allowlist.
import assert from "node:assert/strict";
const appUrl = process.argv[2] || process.env.TEST_BASE_URL;
if (!appUrl) throw new Error("Pass the application origin as an argument or set TEST_BASE_URL");
const base = new URL(appUrl).origin;
let assertions = 0;
const pages = ["home", "attack-surface", "vulnerabilities", "incidents", "code-security", "firewall", "audits", "notifications", "profile", "settings"];
const apiPaths = ["/api/data/company", "/api/data/attack-surface", "/api/data/vulnerabilities", "/api/data/code-security"];
function check(condition, message) { assert.ok(condition, message); assertions++; }
async function get(path, cookie) { return fetch(base + path, { headers: cookie ? { Cookie: cookie } : {} }); }
async function post(path, body, cookie) { return fetch(base + path, { method: "POST", headers: { "Content-Type": "application/json", ...(cookie ? { Cookie: cookie } : {}) }, body: JSON.stringify(body) }); }
async function login(email) {
  const res = await post("/api/auth/login", { email });
  check(res.ok, `login ${email}`);
  const cookie = res.headers.get("set-cookie")?.split(";")[0];
  check(cookie?.startsWith("spyder_session="), "HTTP-only session issued");
  check(res.headers.get("set-cookie").includes("HttpOnly"), "cookie inaccessible to browser JavaScript");
  return { cookie, user: await res.json() };
}

for (const page of pages) {
  const response = await get(`/${page}`);
  const html = await response.text();
  check(response.ok && html.includes("Login to Spyder") && !html.includes("Company not registered"), `anonymous login screen on /${page}`);
  check(!html.includes("Acme Corp"), `no company data in anonymous /${page}`);
}
for (const path of apiPaths) {
  const response = await get(path);
  check(response.status === 401 && (await response.json()).error === "Please sign in to continue", `anonymous denial on ${path}`);
}
for (const path of ["/api/agent", "/api/onboarding"]) check((await post(path, { message: "CVEs" })).status === 401, `anonymous denial on ${path}`);
const unregistered = await post("/api/auth/login", { email: "unregistered@example.com" });
check(unregistered.status === 401 && (await unregistered.json()).error === "Company not registered", "unregistered login shows registration error");
check((await post("/api/auth/signup", { email: "agarwallakshya94@gmail.com" })).status === 404, "signup endpoint is removed");

const primary = await login("  AGARWALLAKSHYA94@GMAIL.COM  ");
check(primary.user.companyId === 1, "primary email maps to dataset 1");
for (const page of pages) {
  const response = await get(`/${page}`, primary.cookie);
  const html = await response.text();
  check(response.ok && html.includes("Acme Corp") && !html.includes('<h1 class="mb-2 text-2xl font-bold text-slate-900 dark:text-white">Company not registered'), `registered dashboard /${page}`);
}
for (const path of apiPaths) check((await get(path, primary.cookie)).ok, `authenticated ${path}`);

for (const [email, id, name] of [["security@northstar.example", 2, "Northstar Health"], ["admin@harbor.example", 3, "Harbor Commerce"]]) {
  const session = await login(email);
  const payload = await (await get("/api/data/company", session.cookie)).json();
  check(session.user.companyId === id && payload.data.company.name === name, `${name} dataset`);
  check(payload.data.attackSurface.metadata.organization === name, `${name} attack surface`);
  const reply = await (await post("/api/agent", { message: "company profile and CVEs" }, session.cookie)).json();
  check(reply.companyName === name && reply.sections.find(section => section.type === "profile").data.name === name, `${name} chatbot uses its own data`);
}

const started = performance.now();
const reply = await post("/api/agent", { message: "show CVEs and alerts" }, primary.cookie);
const result = await reply.json();
check(reply.ok && result.sections.some(section => section.type === "cve") && result.sections.some(section => section.type === "alerts"), "mixed chatbot result sections");
check(performance.now() - started >= 2000, "chatbot waits at least two seconds");
const fallback = await post("/api/agent", { message: "tell me a joke about bananas" }, primary.cookie);
check(fallback.status === 503 && (await fallback.json()).error === "Sorry cannot reached to the servers due to network issue", "unmatched chatbot error");
check((await post("/api/agent", { message: "" }, primary.cookie)).status === 400, "empty chatbot input rejected");
const tampered = primary.cookie.slice(0, -1) + (primary.cookie.endsWith("a") ? "b" : "a");
check((await get("/api/data/company", tampered)).status === 401, "tampered cookie denied");
const logout = await post("/api/auth/logout", {}, primary.cookie);
check(logout.ok && logout.headers.get("set-cookie").includes("Max-Age=0"), "logout clears session cookie");
console.log(`Passed ${assertions} local HTTP checks: all protected pages/APIs, registered and unregistered emails, company isolation, chatbot delay, fallback, cookie integrity, and logout.`);
