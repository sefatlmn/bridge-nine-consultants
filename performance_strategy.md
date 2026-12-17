# Performance Strategy

## Hot paths
- The primary user-facing app is the static Bridge Nine site (`artifacts/bridge-nine`); its likely hot path is page load and route rendering. No traffic profile or production latency telemetry was available in this scan.
- The API artifact currently exposes only `/api/healthz`; no business request handlers were found.

## Large / growing tables
- None identified. The Drizzle schema is an empty placeholder and no database queries or data-backed routes exist in the current source.

## Dismissed categories
- (None yet)
