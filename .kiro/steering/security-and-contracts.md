# Sonaraim Security, Zero-HTML & Deployment Steering

## Security Gates

- **Fail-Closed Authentication**: `sonaraim-node`, `sonaraim-b2b`, `sonaraim-admin`, and `sonaraim-app` reject unauthenticated requests with `401 Unauthorized` by default; all token and HMAC comparisons use constant-time equality.
- **Anti-SSRF & Anti-IDOR**: `sonaraim-b2b` validates every merchant `callback_url` against loopback, RFC 1918 private ranges, link-local metadata (`169.254.169.254`), CGNAT, and IPv6 ULA before opening sockets, and enforces `authenticated_tenant == body.tenant_did` (`403 forbidden_tenant_mismatch`).
- **Zero-HTML Card Rendering**: `SonaraimCard` payloads are validated against a strict component whitelist (`TEXT`, `KEY_VALUE_ROW`, `ACTION_BUTTON`, `SLOT_PICKER`, `PAYMENT_SUMMARY`, `MEDIA_PREVIEW`) and action whitelist (`confirm_order`, `select_slot`, `authorize_payment`, `open_deep_link`, `acknowledge`, `select_option`, `request_receipt`). Any `<`, `>`, `javascript:`, `data:`, or inline event handler is rejected before signature verification or rendering.
- **Anti-Replay Protection**: card actions require a fresh `webhook_timestamp` within the replay window (`B2B_WEBHOOK_REPLAY_SECS`) and a valid HMAC-SHA256 signature; WebAuthn passkeys enforce one-time challenges and strictly increasing signature counters.

## Live Sandbox & Deployment Contract

- Public deployment endpoints:
  - App & Instant Web Clip: `https://sonaraim.apulab.info`
  - Core P2P & DID Node: `https://nodesonar.apulab.info`
  - Enterprise B2B Gateway: `https://b2bsonar.apulab.info`
  - Operator & Card Studio Console: `https://adminsonar.apulab.info`
- Never run destructive volume operations (`docker compose down -v` or `docker volume rm`) against live environments; use surgical single-service updates (`docker compose up -d --no-deps <service>`).
