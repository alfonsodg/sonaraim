# Spec 03 — Enterprise B2B Gateway, Consent Gate & AI Stream (`sonaraim-b2b`)

## 1. Overview

`sonaraim-b2b` is the enterprise gateway that bridges B2B tenants (`did:web:`), WhatsApp Cloud API templates, CRM webhooks, payment intents, and incremental AI Agent streams into the Sonaraim E2EE mesh without per-message fees.

## 2. Requirements (EARS Format)

- **REQ-01 (Cryptographic Consent Gate & Fixed-Window Rate Limit)**: WHEN a tenant dispatches a `PROMOTIONAL` message, THE gateway SHALL verify an active, non-revoked `ConsentToken` and enforce `B2B_PROMO_RATE_LIMIT_RPS` using Valkey `INCR` + `EXPIRE` (with matching windowed in-memory fallback).
- **REQ-02 (Smart Fallback & Authenticated Node Relay)**: WHEN dispatching a message (`POST /v1/messages` or `/v1/whatsapp-compat/:phone_id/messages`), THE gateway SHALL route onboarded recipients to `sonaraim-node` (`/v1/relay/envelopes` with `Authorization: Bearer <B2B_NODE_API_TOKEN>`) via the durable retry queue and return an Instant Web Clip magic link (`/c/:token`) for non-onboarded recipients.
- **REQ-03 (Signed Card Actions with Anti-Replay, Anti-IDOR & Anti-SSRF)**: WHEN processing `POST /v1/cards/actions`, THE gateway SHALL verify the tenant Bearer token, reject `tenant_did` mismatches (`403 forbidden_tenant_mismatch`), validate `webhook_timestamp` within `B2B_WEBHOOK_REPLAY_SECS`, verify the keyed HMAC-SHA256 signature, and validate `callback_url` against SSRF private/loopback/metadata IP ranges before dispatching.
- **REQ-04 (Hashed Credential Snapshots & Atomic Persistence)**: THE gateway SHALL store tenant Bearer keys as SHA-256 digests in atomic checksummed snapshots (`state.jsonl.tmp` → `fsync` → `rename`), auto-migrating legacy snapshots on load and preserving hashes across re-saves.
- **REQ-05 (Incremental AI Stream & Authenticated Analytics)**: THE gateway SHALL stream multi-delta JSON frames over `B2B_GRPC_PORT` (`src/ai_stream.rs`) and require tenant Bearer authentication on `GET /v1/tenants/:did/analytics` and `/subscription`.
