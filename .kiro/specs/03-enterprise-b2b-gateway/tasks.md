# Tasks — `sonaraim-b2b`

- [x] **Task 3.1**: Implement Consent Gate, Smart Fallback engine, and 1-click WhatsApp Cloud API adapter (`#1`, `#2`, `#3`, `#13`).
- [x] **Task 3.2**: Harden webhook HMAC-SHA256 verification (RFC 4231), tenant IDOR checks, pre-connect SSRF validation, and replay-window enforcement (`#11`, `#15`, `#16`, `#17`, `#21`).
- [x] **Task 3.3**: Require tenant Bearer authentication and DID ownership on `GET /v1/tenants/:did/analytics` and `/subscription` (`#19`).
- [x] **Task 3.4**: Implement fixed-window Valkey `INCR`+`EXPIRE` promotional rate limiter and matching in-memory window (`#20`).
- [x] **Task 3.5**: Implement hashed credential persistence, atomic checksummed snapshots, idempotent re-save, and legacy migration (`#7`, `#14`, `#22`).
- [x] **Task 3.6**: Wire durable exponential-backoff delivery queue, authenticated `B2B_NODE_API_TOKEN` relay forwarding, and multi-delta AI stream (`#8`, `#9`, `#23`, `#24`).
