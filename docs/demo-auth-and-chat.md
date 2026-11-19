# Demo authentication and assistant

Run `corepack pnpm install --frozen-lockfile`, copy `.env.example` to `.env.local`, and run `corepack pnpm dev`.
The pnpm version is pinned in `package.json`. Vercel uses `pnpm-lock.yaml`; after changing dependencies, run `corepack pnpm install` and commit both `package.json` and `pnpm-lock.yaml` together before deploying.
No database or Azure credentials are required for these demo features.

## Registered emails and company datasets

Edit `data/registered-emails.txt`. Use one full email address and dataset number per line:

```text
agarwallakshya94@gmail.com - 1
security@northstar.example - 2
admin@harbor.example - 3
another@example.com - 99
```

The number selects `data/companies/<number>.json`. If that file does not exist, the email gets dataset 1. An omitted or invalid number also selects 1. Emails are case-insensitive; surrounding spaces and blank lines are ignored. Lines starting with `#` are comments. Keep spaces around the ` - ` separator. Use the full `@gmail.com` address, not `@gmail`.

Dataset 1 preserves the original Acme demo data and is assigned to `agarwallakshya94@gmail.com`. Datasets 2 and 3 contain Northstar Health and Harbor Commerce demo profiles, domains, vulnerabilities, repositories, incidents, alerts, settings, and overview metrics. Edit the JSON directly or regenerate the starting snapshots with `node scripts/generate-demo-data.mjs` on Node 24+. Datasets 4 and 5 add Pinecrest Finance (`pinecrest.example`) and Meadow Health (`meadow.example`) with distinct security profiles. Assign an email to `4` or `5` in the allowlist to use them. Regeneration without arguments overwrites manual changes to all five files; use `node scripts/generate-demo-data.mjs 4 5` to generate only the new datasets.

The public `/` landing page remains accessible so visitors can sign in. All ten dashboard pages show a simple login screen at the requested URL when signed out. **Company not registered** appears inline only after an unregistered email attempts to sign in. All data, agent, and onboarding endpoints check the same server session. A signed, HTTP-only cookie stores the session for seven days. Removing an email revokes its session on the next server request; navigation and window focus also recheck it. The sidebar's bottom arrow signs out. Browser localStorage is not used as proof of identity.

Demo mode deliberately accepts an allowlisted email without verifying ownership. It is a sign-in simulation for demonstrations. To verify email ownership, enable Google mode below.

## Optional real Google sign-in

In `.env.local` for development, or in Vercel project environment variables for hosting, fill these values and restart or redeploy:

```dotenv
AUTH_MODE=google
APP_URL=
AUTH_SECRET=<a random value from openssl rand -hex 32>
GOOGLE_CLIENT_ID=<your web client ID>
GOOGLE_CLIENT_SECRET=<your web client secret>
```

Create a Google OAuth **Web application** client and register this authorized redirect URI:

```text
https://<your-deployed-domain>/api/auth/google/callback
```

App navigation and API requests use relative paths. Leave `APP_URL` blank to infer the current origin, including Vercel preview and custom domains. Set it only to force a canonical origin. Google requires an absolute callback URL: register the exact deployed origin plus `/api/auth/google/callback` for each domain you use with Google sign-in. If your Google consent screen is in testing, add the intended Google accounts as test users. See Google's [web server OAuth setup guide](https://developers.google.com/identity/protocols/oauth2/web-server).

Google mode uses an authorization-code exchange, a signed state cookie, PKCE, and Google's verified email response. The same email allowlist applies. Plain email demo login is disabled in this mode. Credentials are server-only. Real Google sign-in requires your credentials and consent configuration and cannot be verified using empty placeholders.

## Dummy chatbot

The **Ask Spyder** button appears at the bottom right of every signed-in dashboard page. The conversation survives dashboard navigation and can be cleared or minimized. A response takes **2 seconds + 0–2000 random milliseconds**. It uses only the current company's JSON data and never calls Azure or an external AI model.

Examples:

- `Show CVEs` or `Tell me about CVE-2023-44487`: CVE cards, risk badges, probability, assets, and expandable risk reasoning from the vulnerabilities UI.
- `Attack surface assets`: the asset tree and selectable asset details.
- `Code security`: repository findings and selectable code context.
- `Recent incidents`, `Firewall rules`, `CORS and SSRF audits`, `Alerts`, `Company profile`, `Settings`, or `Security overview`: matching security panels.
- `Show CVEs and alerts`: both result types in one response.

Matching ignores case. CVE IDs and supported product names can narrow results. A known category with no matching company record shows an empty result. Prompts with no supported keywords return exactly:

```text
Sorry cannot reached to the servers due to network issue
```

`POST /api/agent` accepts `{ "message": "Show CVEs" }`. It returns structured `sections` for the UI, or a JSON error with status 503 for unmatched prompts. A missing or invalid session returns 401 with `Please sign in to continue` before the simulated delay.

## Verification

On Node 24+, run `npm run test:demo` for allowlist parsing, dataset consistency, keyword matching, and company isolation tests. With `npm run dev` running, use `node scripts/test-demo-http.mjs <application-origin>` for 64 HTTP checks covering all ten dashboard pages, protected APIs, the three demo accounts, cookie tampering, chatbot timing and errors, and logout. This HTTP check expects `AUTH_MODE=demo` and the supplied demo emails in the allowlist.

`npm run build` verifies production compilation. The repository already configures builds to skip TypeScript validation; the original, unused Azure SDK helper still has TypeScript errors, and several original components have ESLint errors. These are separate from the demo implementation.

Run `node --test scripts/test-routing.mjs` on Node 24+ to check deployment origins, Vercel forwarded headers, optional origin overrides, and safe relative return paths. Set a stable `AUTH_SECRET` in Vercel environment variables so sessions work across serverless functions.
