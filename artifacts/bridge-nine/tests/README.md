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
