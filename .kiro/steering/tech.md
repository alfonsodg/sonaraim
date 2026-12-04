# Sonaraim Technical Steering — Polyglot Stack & Cryptographic Standards

## Approved Technology Stack

| Layer | Component | Runtime & Key Primitives |
| :--- | :--- | :--- |
| Protocol & Wire | `sonaraim-protocol` | Rust 2021 (`#![forbid(unsafe_code)]`), `ed25519-dalek` v3, `x25519-dalek` v3, `chacha20poly1305` v0.10, `curve25519-dalek` v5 (ristretto255 2HashDH OPRF), `sha2` / `hkdf` / `hmac`, `zeroize`, optional `wasm-bindgen` bridge |
| Core Relay & DID Node | `sonaraim-node` | Rust (`ed25519-dalek` v3, `rustls` + `webpki-roots`), custom HTTP/1.1 server, UDP gossip daemon, SHA-256 Merkle log, domain-split WAL (`kt_log.wal` + `relay_mailboxes.wal` with `fsync`), Valkey RESP list queues, S3 SigV4 presigning |
| Enterprise B2B Gateway | `sonaraim-b2b` | Rust std-only HTTP/1.1 + TCP AI stream server, RFC 2104/4231 HMAC-SHA256, atomic checksummed JSONL snapshots, Valkey fixed-window rate limiter, async exponential-backoff delivery queue with dead-letter logging |
| Operator & Studio Console | `sonaraim-admin` | Node.js 22 native ESM (zero external runtime dependencies), SSR progressive enhancement, HMAC-SHA256 session cookies, constant-time token comparison, SSE live telemetry stream (`/api/live-telemetry/stream`) |
| B2C Web, Clip & Mobile | `sonaraim-app` | Node.js 22 native ESM web server + PWA Service Worker (`public/sw.js`) + React Native / Expo SDK 51 (`react-native-quick-crypto` 1.1.10 JSI WebCrypto polyfill, E2EE media pointers, LiveKit call coordinator) |
| Coordinator & E2E | `sonaraim` root | JSON Schema 2020-12 contract validator (`src/validate_contracts.mjs`), Docker Compose (`deploy/compose/docker-compose.yml`), Nginx TLS edge proxy (`configs/nginx/sonaraim.conf.template`), Playwright 1.55.1 E2E suite (`tests/e2e/`) |

## Non-Negotiable Engineering Rules

1. **Zero Hardcoded Secrets or Endpoints**: all hosts, ports, credentials, and keys are injected via environment variables and validated at startup (fail-closed outside explicit dev opt-in).
2. **Modularity & File Size Limits**: keep source modules focused and under 300 lines (hard ceiling 500 lines), splitting protocol, routing, persistence, and UI rendering cleanly.
3. **Cross-Runtime Cryptographic Determinism**: Rust and Node.js WebCrypto share versioned canonical test vectors (`sonaraim-protocol/tests/vectors/v1.json`) verified by `scripts/verify-vectors.mjs`.
4. **Strict TDD**: every feature or bug fix starts with a failing unit, integration, contract, or Playwright E2E test before production code is modified.
