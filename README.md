# Fixpunkt IT – Schnelle Hilfe. Klare Lösungen.

React / Express / tRPC / Drizzle site for a German IT support business: marketing
pages, a contact and appointment form, a customer ticket portal and an admin area.

- `pnpm dev`: development server; honors `PORT` (default 3000).
- `pnpm build` / `pnpm start`: build and serve `dist/index.js` and `dist/public/`.
- `pnpm check` / `pnpm test`: types and application tests.
- `pnpm db:migrate`: apply checked-in migrations. `pnpm db:push`: generate and apply new schema changes.

Start with the Webdev skill's default-template guide. Platform login, storage, payments and service contracts live in its shared references; read the relevant capability before extending its helper.

`server/_core/publicConfig.ts` exposes only named public runtime values. Private keys stay server-side. The platform serves managed `/manus-storage/` assets; the application does not register a second proxy.

Platform configuration is readable and editable through `webdev.config`. Default settings are initial values, not enforced constraints. The agent may modify the files, commands and configuration or follow the flexible guide for another stack.

## Request pipeline

```
request → request id + access log → security headers → JSON body limits
        → /api/health, /api/ready, platform config, OAuth
        → API rate limit → tRPC (per-procedure rate limit, auth, validation)
        → static files / Vite
```

## Hardening and reliability

**Input contracts** – `shared/validation.ts` holds the Zod schemas used by the API
and mirrored by the forms. Text is stripped of control characters, emails are
lowercased, phone numbers are pattern-checked, appointment slots must parse and
lie between now and one year ahead, and every field has a hard length cap. The
tRPC error formatter turns Zod failures into one readable German sentence plus a
`issues` array instead of the raw JSON blob.

**Abuse protection** – `server/_core/rateLimit.ts` implements a fixed-window
limiter. Public forms use one budget per IP, signed-in ticket activity one budget
per account, and the whole `/api` prefix has a coarse safety net. Both forms also
carry a honeypot field: a filled value is acknowledged without writing anything.

| Variable | Default | Meaning |
| --- | --- | --- |
| `FORM_RATE_LIMIT_MAX` | `20` | submissions per window for the public forms |
| `FORM_RATE_LIMIT_WINDOW_MS` | `900000` | form window (15 min) |
| `TICKET_RATE_LIMIT_MAX` | `30` | tickets/messages per window per account |
| `TICKET_RATE_LIMIT_WINDOW_MS` | `3600000` | ticket window (1 h) |
| `API_RATE_LIMIT_MAX` | `300` | requests per window across `/api` |
| `API_RATE_LIMIT_WINDOW_MS` | `60000` | API window (1 min) |
| `TRUST_PROXY` | `1` in production, off in dev | proxy hops in front of the app |
| `LOG_LEVEL` | `info` | `debug`, `info`, `warn` or `error` |

`TRUST_PROXY` matters: the client address used for rate limiting comes from
`X-Forwarded-For`, and Express only trusts that header when the hop count is
configured.

**Workflow rules** – `shared/ticketWorkflow.ts` is the single source of truth for
ticket and request status changes. Customers cannot write to a resolved or closed
ticket, an admin answer hands the ticket back to the customer
(`waiting_customer`), a customer reply moves it back to `in_progress`, and the
admin UI only offers transitions the API accepts.

**Audit trail** – every admin status change and reply is appended to `audit_log`
with actor, entity, ids and the before/after status, and shown in the admin
overview under "Letzte Änderungen". A failed audit write is logged and never
blocks the customer-facing action.

**Observability** – one JSON log line per request with `requestId`, method, path,
status and duration. Query strings are not logged. Responses carry `X-Request-Id`,
and internal errors are logged with their real cause while the browser only sees a
stable message plus the request id to quote in a support mail.

**Health** – `GET /api/health` reports uptime, version and database latency;
`GET /api/ready` returns 503 when the database does not answer, which is what a
deploy gate should watch.

**Headers** – `nosniff`, `SAMEORIGIN` framing, `strict-origin-when-cross-origin`
referrers, a restrictive `Permissions-Policy`, `same-origin-allow-popups` and HSTS
in production. No CSP is shipped on purpose: the hosting platform injects its own
editor and analytics scripts and the site loads Google Fonts, so a policy strict
enough to matter would break the preview. Doing it properly needs a nonce-based
policy and a decision about those third parties.

**Container** – the Dockerfile is a two-stage build: everything is compiled with
dev dependencies, then only production dependencies and `dist` are copied into a
slim image that runs as the unprivileged `node` user with a `HEALTHCHECK`.

**CI** – `.github/workflows/ci.yml` runs typecheck, tests and build on every push
and pull request. A production audit (`pnpm audit --prod --audit-level high`) is
blocking, the full-tree audit is informational because most remaining advisories
sit in the build toolchain.

**Dependencies** – `pnpm.overrides` pins the transitive packages that carried
advisories (`tar`, `postcss`, `browserslist`, `rollup`, `source-map-js`,
`picomatch`, `uuid`, `mdast-util-to-hast`). Together with `vitest` 5 and pnpm
10.34.9 this took the tree from 73 advisories (4 critical, 30 high) to 4 (0
critical, 0 high, 2 moderate, 2 low). Re-check with `pnpm audit` before removing
an override: they exist to force patched versions of packages whose parent has not
released yet.

## Database

`drizzle/0002_support_hardening.sql` adds the indexes the support lists actually
query (`contact_requests(kind, createdAt)`, `support_tickets(userId, updatedAt)`,
`support_messages(ticketId, createdAt)`, …) and the `audit_log` table.

Migrations from 0002 on are written by hand and registered in
`drizzle/meta/_journal.json`. The reason: no snapshot was produced for 0001, so
`drizzle-kit generate` believes the support tables do not exist and would emit
`CREATE TABLE` statements that fail on an existing database. Apply with
`pnpm db:migrate` and verify the journal entry instead of regenerating.

## Deploying to Vercel

The repo ships a Vercel adapter next to the platform deployment, so the same
routes can run as a single Vercel Function:

- `app.ts` (project root) exports the Express app. Vercel detects that default
  export and bundles the app into one function; no rewrite for `/api` is needed
  because the function receives the original path.
- `vercel.json` sets `pnpm build:vercel`, which builds the client with Vite and
  copies `dist/public` to `public/` so the CDN serves it. Rewrites fall back to
  `index.html` for client routes, and the response headers mirror
  `server/_core/securityHeaders.ts` for static assets.
- `server/_core/app.ts` holds the route table; `server/_core/index.ts` adds the
  listener and the dev/static middleware, so a long-running host and the function
  never drift apart.

Import `rintuchowdory/fixpunkt` at vercel.com/new, or run `vercel --prod` from a
clone. Required environment variables:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | MySQL connection string. Without it `/api/ready` answers 503 and the forms fail. |
| `MANUS_JWT_SECRET` | Session cookie signing. |
| `MANUS_PROJECT_ID`, `MANUS_OAUTH_API_URL`, `MANUS_API_URL`, `MANUS_API_KEY` | Platform OAuth, storage and service calls. |
| `TRUST_PROXY` | Optional. Defaults to trusting one proxy hop in production, which is what both hosts need. |

Two limits of an off-platform deploy: the platform-managed MySQL instance is not
reachable from Vercel, so point `DATABASE_URL` at your own MySQL (for example
Aiven or TiDB Serverless) and run `pnpm db:migrate`; and the customer portal logs
in through platform OAuth, so it needs `MANUS_OAUTH_API_URL` set to a real issuer
or it stays closed. The public site, the contact and appointment forms and the
admin area (once a session exists) work with only a database.

Rate limiting is per process. A serverless host runs several instances, so the
in-memory budgets are per instance there; move `server/_core/rateLimit.ts` onto a
shared store before relying on the limits at scale.

## Known limitations

- Rate limits are per process. Scaling to several instances needs a shared store
  (Redis or the database) or the limits multiply by the instance count.
- The site is a client-rendered SPA. `robots.txt`, `sitemap.xml` and per-route
  metadata are in place, but reliable indexing of the service pages would need
  prerendering or SSR.
- No transactional email provider is configured. Requests are stored, nothing is
  mailed, and the UI says so.
- `client/public/sitemap.xml` contains the current `*.manus.space` host; update it
  when the site moves to a custom domain.

## Deploying to Cloudflare Pages

The static client is published at **https://fixpunkt.pages.dev** from a direct
upload, without a Git integration. `pnpm build:vercel` (same output layout) then
`pnpm deploy:pages` reproduces it:

```bash
CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... pnpm deploy:pages
```

Two details of the Pages direct-upload API are easy to get wrong, and
`scripts/deploy-pages.mjs` handles both:

1. Asset keys are the SHA-256 hex digest **truncated to 32 characters**. Full
   64-character digests upload fine but never resolve, and the site then answers
   500 for every path.
2. Routing config must be sent as its own multipart field. `_redirects` is
   ignored for direct uploads, so the SPA fallback lives in
   `deploy/cloudflare/pages-worker.js` and is sent as `_worker.js`. It serves
   `index.html` for client routes and answers `/api/*` with a JSON 404.

What this deployment contains: every page and deep link, hashed assets, robots
and sitemap. What it does not: the JSON API. Contact and appointment forms need
the Express server plus MySQL, and the customer portal needs the platform OAuth
issuer, so those stay on the application host until the API is ported to Workers
(Hono + D1 or an HTTP MySQL driver).
