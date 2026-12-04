# Spec 02 — Decentralized P2P Relay, Key Transparency & DID Node (`sonaraim-node`)

## 1. Overview

`sonaraim-node` is the core relay and identity directory node. It maintains an append-only SHA-256 Merkle Key Transparency log, signs and gossips `SignedTreeHead` datagrams over UDP, resolves `did:web:` documents over TLS, stores and forwards `SealedEnvelope` payloads with domain-split WAL + Valkey durability, and serves blind push/signal endpoints.

## 2. Requirements (EARS Format)

- **REQ-01 (Key Transparency & Signed Tree Heads)**: WHEN an identity (`did:sonaraim:` or `did:web:`) is registered, THE node SHALL append its commitment to the SHA-256 Merkle log, persist the entry to `kt_log.wal` with `fsync`, and sign the resulting `SignedTreeHead` with Ed25519 (`NODE_STH_SIGNING_SEED`).
- **REQ-02 (Live `did:web:` TLS Verification)**: WHEN resolving a `did:web:` identity, THE node SHALL fetch `https://<domain>/.well-known/did.json` over TLS (`rustls` + `webpki-roots`), verify matching `id` and non-empty `verificationMethod`, cache the result with TTL, and set `verified_b2b: true` only when verified.
- **REQ-03 (UDP Gossip Daemon & Equivocation Detection)**: AT startup, THE node SHALL bind the UDP gossip socket (`NODE_P2P_LISTEN_ADDR`), join `NODE_BOOTSTRAP_PEERS`, broadcast signed tree heads periodically and on change, verify incoming Ed25519 STH signatures, and reject conflicting heads for the same `(node_id, tree_size)` with `409 Conflict`.
- **REQ-04 (Domain-Split Durable WAL & Valkey Mailbox Queue)**: WHEN queuing or acknowledging relay envelopes, THE node SHALL persist envelope state to `relay_mailboxes.wal` (separate from `kt_log.wal`) and Valkey list queues (`RPUSH`/`LRANGE`/`LREM`), restoring both identities (`did_index` + `phone_index`) and surviving envelopes on restart.
- **REQ-05 (Structural JSON Parsing & Fail-Closed Auth)**: THE node SHALL parse JSON payloads structurally (`src/json.rs`, supporting colons, escapes, and arbitrary key order) and require constant-time Bearer authentication (`NODE_API_AUTH_TOKEN`) on all write and peer-replication routes.
