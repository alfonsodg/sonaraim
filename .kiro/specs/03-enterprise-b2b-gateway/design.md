# Design — `sonaraim-b2b`

## Architecture & Module Decomposition

1. **`src/http_api.rs` & `src/routes.rs`**: Multi-threaded HTTP/1.1 router handling `/v1/tenants`, `/v1/tenants/rotate-key`, `/v1/messages`, `/v1/whatsapp-compat/:phone_id/messages`, `/v1/cards/actions`, `/v1/consents/revoke`, `/v1/payments/intents`, `/v1/integrations/crm/:provider/events`, `/v1/tenants/:did/analytics`, `/v1/tenants/:did/subscription`, `/health`, and `/metrics`.
2. **`src/persistence.rs` & `src/snapshot_migrate.rs`**: Hashed credential store (`api_key_sha256` + derived `signing_secret_sha256`), atomic `tmp`+`fsync`+`rename` writer with trailing SHA-256 checksum line, and seamless migration for legacy snapshots and camelCase/snake_case tenant provisioning payloads.
3. **`src/rate_limit.rs` & `src/consent.rs`**: Cryptographic `ConsentToken` verifier and Valkey RESP `INCR`+`EXPIRE` fixed-window rate limiter with visible error reporting.
4. **`src/hmac_sha256.rs`, `src/webhooks.rs` & `src/url_validator.rs`**: RFC 4231 HMAC-SHA256 engine, constant-time signature comparator, timestamp replay-window verifier, and pre-connect DNS/IP anti-SSRF validator.
5. **`src/delivery_queue.rs`, `src/delivery_wiring.rs` & `src/outbound_dispatcher.rs`**: Durable hex-encoded delivery queue with exponential backoff, deterministic jitter, dead-letter logging, and authenticated `B2B_NODE_API_TOKEN` relay forwarding.
6. **`src/ai_stream.rs`, `src/whatsapp_adapter.rs` & `src/crm_connectors.rs`**: Incremental multi-delta TCP/JSON AI agent stream server, 1-click Meta WhatsApp Cloud API payload translator, and Chatwoot/Zendesk/HubSpot event normalizers.

## Verification Contract

- `cargo fmt --check && cargo clippy --all-targets -- -D warnings && cargo test` (17 test suites, 48 tests passing).
- Live Sandbox verification on `https://b2bsonar.apulab.info/health` and `/metrics`.
