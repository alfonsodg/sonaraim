# Design — Coordinator & E2E (`sonaraim`)

## Architecture & Module Decomposition

1. **`src/validate_contracts.mjs` & `configs/schemas/sonaraim-card.schema.json`**: Deterministic validator enforcing JSON Schema 2020-12 structure, allowed component types, and URI safety across the ecosystem.
2. **`deploy/compose/docker-compose.yml`, `configs/nginx/sonaraim.conf.template`, `configs/prometheus/alerts.yml` & `deploy/scripts/backup-sonaraim.sh`**: Production container orchestration (`postgres:17-alpine`, `valkey/valkey:9-alpine`, `minio`, `sonaraim-node`, `sonaraim-b2b`, `sonaraim-admin`, `sonaraim-app-web`, optional `livekit` under `calls` profile), HSTS/CSP/rate-limited Nginx edge proxy, Prometheus alert rules, and automated `pg_dump` + Valkey `BGSAVE` backups.
3. **`tests/e2e/` (Playwright 1.55.1)**:
   - `hosts.mjs`: Maps `sonaraim.apulab.info`, `nodesonar.apulab.info`, `b2bsonar.apulab.info`, and `adminsonar.apulab.info`.
   - `health.spec.mjs`, `gates.spec.mjs`, `render.spec.mjs`, `studio-auth.spec.mjs`, and `clip.spec.mjs`: 15 automated E2E checks against the live deployment.

## Verification Contract

- `node --test tests/contracts.test.mjs` (11/11 contract tests passing).
- `cd tests/e2e && npx playwright test` (15/15 live E2E tests passing).
