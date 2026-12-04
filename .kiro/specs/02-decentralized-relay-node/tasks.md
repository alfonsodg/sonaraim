# Tasks — `sonaraim-node`

- [x] **Task 2.1**: Implement SHA-256 Merkle Key Transparency log, inclusion proofs, and HTTP DID/relay endpoints (`#1`, `#3`, `#17`).
- [x] **Task 2.2**: Split identity WAL (`kt_log.wal`) and envelope WAL (`relay_mailboxes.wal`) with `fsync` and dual startup replay including `phone_index` (`#16`, `#20`, `#22`).
- [x] **Task 2.3**: Implement Ed25519 `SignedTreeHead` signing/verification and live TLS `did:web:` document resolver (`src/did_web.rs`, `#21`).
- [x] **Task 2.4**: Start background UDP gossip daemon in `main.rs` with bootstrap peer join and periodic STH broadcast (`src/gossip_daemon.rs`, `#19`).
- [x] **Task 2.5**: Add per-peer Bearer auth and `rustls` TLS support for cross-node federation and replication (`src/federation_client.rs`, `#11`, `#18`).
- [x] **Task 2.6**: Replace naive string scanners with structural JSON parser (`src/json.rs`) so colon-bearing DID mailbox IDs round-trip cleanly (`#25`).
