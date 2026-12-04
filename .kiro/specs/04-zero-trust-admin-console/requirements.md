# Spec 04 — Zero-Trust Operator Console & Visual Card Studio (`sonaraim-admin`)

## 1. Overview

`sonaraim-admin` is the zero-dependency Node.js 22 ESM Server-Side Rendered (SSR) console for P2P node operators and B2B enterprise tenants. It provides P2P mesh health monitoring, Merkle epoch drift evaluation, `did:web:` KYB verification, tenant/peer provisioning, SSE live telemetry, and the Visual Card Studio.

## 2. Requirements (EARS Format)

- **REQ-01 (Fail-Closed Constant-Time Operator Auth)**: WHEN any protected route (`/operator`, `/studio`, `/api/live-telemetry`, `/api/live-telemetry/stream`, `/api/billing/summary`, `POST /operator/*`, `POST /studio/cards`) is requested, THE console SHALL verify `ADMIN_OPERATOR_TOKEN` via Bearer header or HMAC-SHA256 `HttpOnly` session cookie using `timingSafeEqual` (`safeEqualString`), including during `POST /login`.
- **REQ-02 (Visual Card Studio & Masked Credential Preview)**: WHEN an operator submits `POST /studio/cards`, THE console SHALL build and validate a Zero-HTML `SonaraimCard`, compute its SHA-256 signing manifest, dispatch it live to `sonaraim-b2b` (`POST /v1/messages`) when `recipientDid` is provided, and render only a masked API key preview (`maskTenantApiKey`) without echoing the full secret in HTML.
- **REQ-03 (Live Telemetry & Progressive SSE Stream)**: THE console SHALL aggregate live upstream health, anchors, and peer lists from `sonaraim-node` and `sonaraim-b2b` (`/api/live-telemetry`) and expose an authenticated Server-Sent Events stream (`/api/live-telemetry/stream`) with `<noscript>` SSR fallback and `EventSource` error handling on `/operator`.
- **REQ-04 (Interactive Tenant & Peer Provisioning)**: THE console SHALL provision B2B tenants (`POST /operator/tenants` → `sonaraim-b2b /v1/tenants`) and register federated peers (`POST /operator/peers` → `sonaraim-node /v1/p2p/peers`).
