# Bridge Nine regression checks

Run from the workspace root with the project's Node.js 24 runtime:

```sh
pnpm --filter @workspace/bridge-nine test
pnpm --filter @workspace/bridge-nine typecheck
pnpm --filter @workspace/bridge-nine build
```

The tests use Node's built-in test runner and TypeScript stripping; no additional
test dependency is required. They cover integer half-point scoring, result-band
boundaries, invalid selections, immutable answer locking, repeated confirmation,
reload-warning conditions, modified-link behavior, and both directions of tip
control focus restoration.

Browser integration remains a separate check. The 2026-12-01 audit exercised the
learner journey in Chromium at 320, 390, 768 and 1440 pixels, followed by a focused
recheck of observed defects. Its automation ran in the testing environment, not
as a retained local Playwright suite. Do not treat the unit tests as proof of DOM
focus behavior, accessibility compliance, or cross-browser support.

## Motion regression check

The retained CDP check samples opening and closing dialogs at 0%, 25%, 50% and
99% of their animations, asserting unchanged position and size. It also checks
tip reopening, focus restoration, route changes, back navigation, one-time
scroll reveals, horizontal overflow, named controls, and reduced motion at
320px, 375px, 414px, 768px, 1280px and 1920px. It completes the seven-question
flow with the Culture Tip penalty and verifies its resulting 6.5/7 score. It
also checks the first keyboard focus ring, mobile menu open/select/close, and
minimum mobile target sizes.
It is Chromium-only, not a cross-browser or full accessibility audit.

With the app running and a headless Chromium listening on port 9222:

```sh
chromium --headless=new --no-sandbox --disable-gpu \
  --remote-debugging-port=9222 --user-data-dir=/tmp/bridge-nine-motion about:blank
# In another shell:
node artifacts/bridge-nine/scripts/check-motion.mjs
```

Optional `CDP_URL` and `MOTION_APP_URL` override the local endpoints.
`MOTION_SCREENSHOTS=1` also saves sampled dialog screenshots under `/tmp`.
