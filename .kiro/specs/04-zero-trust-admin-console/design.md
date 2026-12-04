# Design — `sonaraim-admin`

## Architecture & Module Decomposition

1. **`src/server.mjs` & `src/httpHelpers.mjs`**: Native `node:http` router, body parser (JSON + `application/x-www-form-urlencoded`, 64 KiB cap), and Prometheus `/metrics` exporter (`sonaraim_admin_http_requests_total`, `studio_cards_built_total`, `tenants_provisioned_total`, `peers_registered_total`, `upstream_reachable`).
2. **`src/authGate.mjs`**: Zero-Trust authentication gate, HMAC-SHA256 session cookie signer, `safeEqualString` constant-time comparator used across Bearer, cookie, and `POST /login` paths, and `/login` SSR view.
3. **`src/cardStudio.mjs` & `src/ui/studioView.mjs`**: Declarative card builder, component/action whitelist validator, deterministic SHA-256 signing manifest generator, and Studio SSR view with `maskTenantApiKey` protection.
4. **`src/operatorConsole.mjs`, `src/apiClient.mjs`, `src/liveTelemetryStream.mjs` & `src/ui/operatorView.mjs`**: Mesh health evaluator, Merkle epoch drift analyzer, KYB checklist evaluator, upstream HTTP client (`AbortSignal.timeout`), and SSE live telemetry emitter (`text/event-stream`).

## Verification Contract

- `node --test tests/*.test.mjs` (30/30 tests passing in both clean environment and `NODE_ENV=production`).
- Live Sandbox verification on `https://adminsonar.apulab.info/login`, `/operator`, `/studio`, `/health`, and `/metrics`.
