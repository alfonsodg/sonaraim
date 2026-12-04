# Design — `sonaraim-node`

## Architecture & Module Decomposition

1. **`src/http_server.rs` & `src/http_auth.rs`**: Thread-safe `Arc<Mutex<NodeState>>` HTTP/1.1 server with constant-time Bearer gate (`NODE_API_AUTH_TOKEN`, fail-closed by default) and URL percent-decoding.
2. **`src/merkle.rs`, `src/p2p.rs` & `src/gossip_daemon.rs`**: SHA-256 append-only Merkle tree with inclusion proofs, Ed25519-signed `SignedTreeHead`, equivocation detector, and background UDP gossip thread (`0.0.0.0:9031`).
3. **`src/did_web.rs` & `src/http_identity.rs`**: HTTPS `/.well-known/did.json` resolver using `rustls`, DID registration/lookup (`/v1/identity`, `/v1/identity/by-phone/:tok`), and HMAC-blinded phone index persisted in WAL.
4. **`src/storage.rs`, `src/envelope_wal.rs` & `src/valkey_store.rs`**: Domain-separated WAL files (`kt_log.wal` and `relay_mailboxes.wal`) with `sync_all` (`fsync`), structural JSON parser (`src/json.rs`), and RESP2 Valkey list client honoring `SELECT db` and surfacing `valkey_last_error` in `/health`.
5. **`src/http_federation.rs` & `src/federation_client.rs`**: Multi-node peer registration (`/v1/p2p/peers`), per-peer Bearer authentication, TLS peer replication (`rustls`), and state sync (`/v1/p2p/sync`).
6. **`src/psi_service.rs`, `src/push_signals.rs` & `src/s3_wal_maintenance.rs`**: HMAC-SHA256 PSI evaluation, S3 SigV4 presigned upload URLs, blind push token registry (`/v1/push/register`), and ephemeral typing/read signals (`/v1/relay/signals`).

## Verification Contract

- `cargo fmt --check && cargo clippy --all-targets -- -D warnings && cargo test` (16 suites, 70 tests passing).
- Live Sandbox health and Prometheus metrics on `https://nodesonar.apulab.info/health` and `/metrics`.
