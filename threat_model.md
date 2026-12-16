# Threat Model

## Project Overview

Bridge Nine is a static, client-rendered educational website and workplace simulation for a university intercultural-communication project. The root site is generated from `artifacts/bridge-nine` and deployed as static content (GitHub Pages build flow); deployment-info currently reports no Replit deployment. The repository also includes an Express API scaffold whose only route is a constant health check, plus design-system and mockup workspaces. No user accounts, business records, or server-side user data are implemented.

## Assets

- **Published educational content and site integrity** — altered content or code could mislead visitors or damage the project’s credibility.
- **Visitor browser context** — visitors’ IP address and browser metadata may be disclosed to externally hosted fonts and the embedded YouTube player when those resources load.
- **Build/deployment integrity** — source and build inputs determine what public static assets are served.
- **Future API secrets/data (not currently implemented)** — the API scaffold has access only to process configuration and a public health response today; any future database, credentials, or private endpoints require a fresh access-control review.

## Trust Boundaries

- **Visitor browser to static site** — all browser state and navigation are user-controlled. The simulation currently keeps answers only in React memory; it sends no user answers to a backend.
- **Static site to third-party content providers** — Google Fonts and YouTube receive browser requests when loaded. Do not send private user data to these embeds.
- **Build environment to published artifacts** — build scripts consume repository files and environment configuration before emitting public static files. Build-time secrets must not be bundled into client assets.
- **API clients to Express API scaffold** — if run, the current server exposes `/api/healthz`, returning only `{status: "ok"}`. `cors()` is permissive, but this route has no private data or mutation; new routes must implement endpoint-specific authentication and authorization before exposing protected data or actions.
- **Development workspaces versus production** — `artifacts/mockup-sandbox` and the design-system preview/components are workspace tooling, not part of the root Bridge Nine static site. Treat them as production surfaces only if deployment wiring is introduced.

## Scan Anchors

- Production static entry: `index.html`, `assets/`, generated from `artifacts/bridge-nine/src/**` by `scripts/build-github-pages.mjs`.
- Current API entry/routes: `artifacts/api-server/src/index.ts`, `app.ts`, `routes/**`; OpenAPI currently specifies only health.
- No database tables are defined in `lib/db/src/schema/index.ts`.
- Development-only/workspace surfaces: `artifacts/mockup-sandbox/**`, `artifacts/bridge-nine-design-system/src/preview/**`; verify deployment reachability before treating them as production.

## Threat Categories

### Spoofing and Elevation of Privilege

The shipped site has no identity, sessions, privileged actions, or persisted user resources, so there is no current account-impersonation or user-role boundary to bypass. The API health route is intentionally public and discloses only a constant status. Any future account or private API route must authenticate a trusted subject and scope each read/write to that subject’s permitted resource before access.

### Tampering and Injection

Visitors interact with fixed scenario choices rendered as React text; answers and scores remain in client memory and are not submitted or trusted by a server. Current content does not flow from visitor input into an HTML, SQL, filesystem, or command-execution sink. Build scripts process trusted repository content. If user-generated content or API-backed state is added, validate it at the server boundary and use safe text rendering/parameterized database operations.

### Information Disclosure

The public SPA contains educational copy and fixed scenario data, not personal records or secrets. External fonts and the video embed necessarily contact third parties from the browser; avoid transmitting private application data to them. Build outputs are public, so secrets must remain server-side. API responses must remain minimal and public only when intended.

### Denial of Service

The static site has no dynamic expensive operation. If the API scaffold gains endpoints, enforce bounded request bodies, timeouts, and appropriate rate limits for costly or unauthenticated operations.
