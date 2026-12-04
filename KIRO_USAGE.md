# How Kiro Was Used to Build Sonaraim (Kiroween 2026 — Frankenstein Category)

Sonaraim is a **Frankenstein** chimera of technologies that rarely coexist in one cohesive system: **Rust cryptographic wire protocols** (`ed25519-dalek`, `x25519-dalek`, `chacha20poly1305`, ristretto255 `2HashDH` OPRF), a **decentralized UDP gossip & SHA-256 Merkle Key Transparency node** (`sonaraim-node`), an **Enterprise B2B WhatsApp/CRM/AI streaming gateway** (`sonaraim-b2b`), a **zero-dependency Node.js 22 SSR Operator & Card Studio console** (`sonaraim-admin`), and a **B2C Dual-Inbox Web/App Clip & React Native/Expo SDK 51 client** (`sonaraim-app`) with WebAuthn COSE Passkeys and Zero-HTML declarative cards.

This document answers the seven Kiroween evaluation questions on how **Kiro** (CLI, Specs, Steering, Hooks, MCPs, and Contract/Vector Testing) drove the design, implementation, hardening, and live verification of Sonaraim.

---

## 1. Kiro CLI & Spec-Driven Development (`/.kiro/specs/`)

Rather than prompting ad-hoc code across incompatible runtimes (Rust 2021/2024, Node.js 22 ESM, React Native/Expo 51, Docker/Nginx), the system was decomposed into **six formal Kiro specifications** under [`.kiro/specs/`](.kiro/specs/):

1. [`01-protocol-crypto-wire`](.kiro/specs/01-protocol-crypto-wire/requirements.md) — EARS requirements, module design, and tasks for `sonaraim-protocol` (RFC 8032 Ed25519, RFC 7748 X25519, ChaCha20-Poly1305 Sealed Sender, RFC 8785 JCS escaping, ristretto255 OPRF with Chaum-Pedersen DLEQ proofs, `CryptoProvider` trait seam, and WASM/TypeScript bridge).
2. [`02-decentralized-relay-node`](.kiro/specs/02-decentralized-relay-node/requirements.md) — `sonaraim-node` (SHA-256 Merkle Key Transparency log, Ed25519 `SignedTreeHead`, UDP gossip daemon, live TLS `did:web:` resolver, domain-split WAL with `fsync`, Valkey list queues, and structural JSON parser).
3. [`03-enterprise-b2b-gateway`](.kiro/specs/03-enterprise-b2b-gateway/requirements.md) — `sonaraim-b2b` (cryptographic `ConsentToken` gate, Valkey fixed-window rate limiter, 1-click WhatsApp Cloud API adapter, Smart Fallback to Instant Web Clips, anti-SSRF/anti-IDOR/anti-replay HMAC-SHA256 webhooks, atomic hashed credential snapshots, and multi-delta AI TCP/JSON stream).
4. [`04-zero-trust-admin-console`](.kiro/specs/04-zero-trust-admin-console/requirements.md) — `sonaraim-admin` (fail-closed Zero-Trust auth gate with constant-time comparison, Visual Card Studio with masked credential preview, live B2B/Node provisioning, and progressive SSE telemetry).
5. [`05-sovereign-b2c-app`](.kiro/specs/05-sovereign-b2c-app/requirements.md) — `sonaraim-app` (Dual-Inbox `PERSONAL` vs `SERVICES` router, Zero-HTML Card Renderer, real WebAuthn COSE Ed25519 verification, HKDF + AES-256-GCM Zero-Knowledge Vault, offline PWA Service Worker, and Expo SDK 51 mobile app with `react-native-quick-crypto` JSI).
6. [`06-frankenstein-orchestration-e2e`](.kiro/specs/06-frankenstein-orchestration-e2e/requirements.md) — Root coordinator contracts (`src/validate_contracts.mjs`), parameterized Docker Compose & Nginx TLS edge proxy, and the 15-test Playwright E2E suite (`tests/e2e/`).

Each spec follows the `requirements.md` (EARS notation) → `design.md` (module boundaries & verification contract) → `tasks.md` (traceable issue-linked tasks) workflow.

---

## 2. Steering Documents (`/.kiro/steering/`)

To prevent architectural drift across five services in two languages and three runtimes, Kiro was guided by four steering documents in [`.kiro/steering/`](.kiro/steering/):

- [`product.md`](.kiro/steering/product.md): Enforces the core product invariants — cryptographic Dual-Inbox separation before rendering, Zero-HTML declarative cards, 1-tap revocable consent, and zero per-message fees.
- [`tech.md`](.kiro/steering/tech.md): Pins exact crate and runtime versions, mandates zero hardcoded configuration, enforces the 300-line file modularity limit, and requires cross-runtime vector parity between Rust and Node.js WebCrypto.
- [`structure.md`](.kiro/steering/structure.md): Maps the consolidated repository layout and keeps `configs/schemas/sonaraim-card.schema.json` synchronized with the Rust and Node validators.
- [`security-and-contracts.md`](.kiro/steering/security-and-contracts.md): Codifies fail-closed authentication, constant-time token comparison, pre-connect anti-SSRF validation, tenant IDOR protection, and the live Sandbox anti-destruction deployment contract.

---

## 3. Agent Hooks (`/.kiro/hooks/`)

Four automated Kiro hooks under [`.kiro/hooks/`](.kiro/hooks/) acted as continuous guardrails during development:

- [`agents-enforcement.json`](.kiro/hooks/agents-enforcement.json) (`UserPromptSubmit`): Injects the non-negotiable Zero-HTML, Zero-Hardcode, Fail-Closed Auth, and Strict TDD rules on every prompt turn.
- [`lint-on-save.json`](.kiro/hooks/lint-on-save.json) (`PostFileSave`): Automatically runs `rustfmt --check` on `.rs` files, `node --check` on `.mjs` modules, and `markdownlint-cli2` on `.md` documentation and specs.
- [`contract-validation.json`](.kiro/hooks/contract-validation.json) (`PostFileSave`): Automatically executes `node --test tests/contracts.test.mjs` whenever card schemas (`configs/schemas/*.json`), sample payloads (`samples/*`), or `docker-compose.yml` are modified.
- [`session-context.json`](.kiro/hooks/session-context.json) (`SessionStart`): Loads the steering documents and active specs at session start so multi-session work resumes without context loss.

---

## 4. Model Context Protocol (MCP) & Multi-Agent Delegation

Kiro's workflow leveraged four MCP servers and subagent delegation slices:

1. **Context7 MCP**: Queried up-to-date API documentation for `ed25519-dalek` v3, `x25519-dalek` v3, `curve25519-dalek` v5 ristretto255, Node.js 22 WebCrypto Ed25519/X25519, and `react-native-quick-crypto` SubtleCrypto coverage.
2. **Sequential Thinking MCP**: Used to design the 28-finding production-readiness remediation plan, isolate the WAL domain-collision bug (`kt_log.wal` vs `relay_mailboxes.wal`), and evaluate the OpenMLS dependency tree spike (`#15`, `#17`).
3. **Basic Memory MCP**: Persisted architectural decisions, owner sign-offs, and cross-session checkpoints.
4. **Playwright CLI / Browser Automation on Remote Sandbox**: Executed multi-viewport (`375x800`, `768x1024`, `1920x1080`) UI verification, live Card Studio form submission, and E2E video capture against the live HTTPS domains on `sandbox-ud-ord`.

---

## 5. Cross-Runtime Vector & Property Testing

A central challenge of a "Frankenstein" Rust + Node.js + React Native architecture is ensuring that a signature or ciphertext produced in one runtime is accepted byte-for-byte in another:

- `sonaraim-protocol` exports canonical JSON test vectors in [`sonaraim-protocol/tests/vectors/v1.json`](sonaraim-protocol/tests/vectors/v1.json) (RFC 8032 Ed25519 test vectors, RFC 8785 JCS card preimages, Ed25519 merchant signatures, and verifiable OPRF DLEQ proofs).
- [`sonaraim-protocol/scripts/verify-vectors.mjs`](sonaraim-protocol/scripts/verify-vectors.mjs) loads those vectors in Node.js 22 and verifies the exact preimage and Ed25519 signature using native W3C `crypto.subtle`.
- Across all modules, **284 automated tests** run green:
  - Coordinator contracts: `11/11` (`tests/contracts.test.mjs`)
  - Playwright live E2E suite: `15/15` (`tests/e2e/`)
  - `sonaraim-protocol`: `41/41` Rust tests + `4/4` TypeScript/WASM bridge tests
  - `sonaraim-node`: `70/70` Rust tests
  - `sonaraim-b2b`: `48/48` Rust tests
  - `sonaraim-admin`: `30/30` Node.js ESM tests
  - `sonaraim-app`: `35/35` Web tests + `68/68` Mobile Expo tests

---

## 6. Why This Fits the "Frankenstein" Category

Traditional messaging platforms force a false choice: consumer apps offer E2EE for chats but force businesses into untrusted WebViews or unverified SMS/chat streams with per-message tolls; enterprise gateways speak webhooks and REST but lack decentralized identity or client-side cryptographic isolation.

With Kiro's spec-driven steering and cross-service contract hooks, Sonaraim stitches together:

- **Decentralized P2P UDP gossip + SHA-256 Merkle Key Transparency** (`sonaraim-node`)
- **Audited Rust cryptography + verifiable ristretto255 OPRF + WASM** (`sonaraim-protocol`)
- **WhatsApp Cloud API 1-click compatibility + AI Agent streaming** (`sonaraim-b2b`)
- **Zero-dependency SSR Operator & Card Studio with SSE** (`sonaraim-admin`)
- **WebAuthn Passkey ZK Vault + Zero-HTML native card rendering** (`sonaraim-app`)

into one working, deployed, end-to-end verified application.
