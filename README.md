# Sonaraim

> Next-Generation Decentralized B2C Messaging & Verifiable B2B Transactional Ecosystem.

[![License: Apache-2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)
[![Security: Zero-Trust E2EE](https://img.shields.io/badge/Security-Zero--Trust%20E2EE-green.svg)](SECURITY.md)
[![Protocol: IETF MLS RFC 9420](https://img.shields.io/badge/Protocol-IETF%20MLS%20RFC%209420-orange.svg)](https://datatracker.ietf.org/doc/html/rfc9420)
[![Network: Federated P2P](https://img.shields.io/badge/Network-Federated%20P2P-cyan.svg)](#-core-architectural-pillars)
[![Architecture: Multi-Service](https://img.shields.io/badge/Architecture-Multi--Service%20Ecosystem-purple.svg)](#-multi-service-ecosystem-architecture)

Sonaraim is an open, high-performance messaging and interactive commerce platform engineered to replace legacy centralized messengers and predatory per-message B2B toll gates. It combines a **Rust-powered decentralized P2P relay mesh (`libp2p` + QUIC + IETF MLS)** with a **developer-first Enterprise B2B Gateway**, **Zero-HTML Declarative Interactive Cards**, and **Passkey-backed Zero-Knowledge identity**.

## 🎃 Kiroween 2026 (Frankenstein Category) — Live Deployment & Kiro Artefacts

- **Kiro Spec-Driven Development, Steering & Hooks**: [`/.kiro/`](.kiro/) ([`specs/`](.kiro/specs/), [`steering/`](.kiro/steering/), [`hooks/`](.kiro/hooks/))
- **How Kiro Built Sonaraim**: [`KIRO_USAGE.md`](KIRO_USAGE.md) & [`docs/KIROWEEN_SUBMISSION.md`](docs/KIROWEEN_SUBMISSION.md)
- **Live Public Endpoints (HTTPS / TLS)**:
  - **B2C App & Instant Web Clip**: [`https://sonaraim.apulab.info/health`](https://sonaraim.apulab.info/health) · [`/login`](https://sonaraim.apulab.info/login) · [`/c/kiroween-live-demo`](https://sonaraim.apulab.info/c/kiroween-live-demo)
  - **Demo entry page (both clients)**: [`https://sonaraim.apulab.info/demo`](https://sonaraim.apulab.info/demo) — links Alice and Bob and lists the federation test
  - **Client 1 by name**: [`https://alice.sonaraim.apulab.info/health`](https://alice.sonaraim.apulab.info/health) · [`/login`](https://alice.sonaraim.apulab.info/login)
  - **Client 2 by name (federated node 2)**: [`https://bob.sonaraim.apulab.info/health`](https://bob.sonaraim.apulab.info/health) · [`/login`](https://bob.sonaraim.apulab.info/login) — bound to `sonaraim-node-2`, so a message from the first client arrives only because the nodes federate
  - **Admin Operator & Card Studio Console**: [`https://adminsonar.apulab.info/health`](https://adminsonar.apulab.info/health) · [`/login`](https://adminsonar.apulab.info/login)
  - **Core P2P & DID Relay Node**: [`https://nodesonar.apulab.info/health`](https://nodesonar.apulab.info/health) · [`/metrics`](https://nodesonar.apulab.info/metrics)
  - **Enterprise B2B Gateway**: [`https://b2bsonar.apulab.info/health`](https://b2bsonar.apulab.info/health) · [`/metrics`](https://b2bsonar.apulab.info/metrics)

---

## ⚡ Why Sonaraim?

To overcome the network effect of incumbent platforms like WhatsApp, Sonaraim delivers immediate, asymmetric value to both sides of the market:

### 📱 For End Users (B2C)

- **True Sovereignty & Metadata Privacy**: End-to-end encryption (IETF MLS RFC 9420) paired with **Sealed Sender** routing—relay nodes deliver encrypted envelopes to cryptographic mailboxes without knowing who is messaging whom.
- **Intelligent Dual Inbox (Personal vs. Services)**: Native separation from day one between **Personal Chats** (family, friends, private groups) and **Verified Service Channels** (banks, healthcare clinics, deliveries, invoices). Zero commercial clutter in personal spaces, with one-tap cryptographic consent revocation.
- **Zero-Redirect Actionable Chat (`Sonaraim Cards`)**: Instead of slow external web links or insecure HTML WebViews, verified businesses send native, cryptographically signed declarative cards directly inside the conversation—live delivery tracking, interactive seat selection, shopping carts, appointment booking, and one-tap payments.
- **Frictionless Portable Identity**: Instant onboarding via **Passkeys (WebAuthn PRF)** backed by a cross-platform **Zero-Knowledge Encrypted Vault**. Users never manage raw seed phrases and never lose encrypted history when switching between iOS and Android.

### 💳 For Businesses & Developers (B2B)

- **End of the "Per-Message Tax"**: Predictable flat-rate SaaS capacity pricing per seat or node capacity—no arbitrary per-template fees for OTPs, utility alerts, or transactional notifications.
- **Toll-Free AI & Native CRM Orchestration**: Connect custom AI agents and existing CRMs (Chatwoot, Zendesk, HubSpot, Salesforce) via low-latency gRPC and signed Webhooks with zero token markups or commercial content lock-in.
- **Cryptographic Brand Verification (`did:sonaraim` & `did:web`)**: Unforgeable enterprise identity backed by a distributed **Key Transparency Merkle Log** and DNSSEC/Ed25519 certificates, eliminating brand impersonation and phishing.
- **1-Click WhatsApp Cloud API Migration + Smart Fallback**: Drop-in translation layer for existing Meta Cloud API templates and webhooks, combined with **Instant Web / App Clip Cards** so 100% of customers can interact with rich notifications on day one—even before installing the native mobile app.

---

## 📸 Screenshots

Captured from the live deployment with `tests/e2e/capture-app-screenshots.mjs` and
`tests/e2e/capture-admin-screenshots.mjs`. The conversation is a real federated exchange between two relay nodes, the
card is a real signed `did:web` card, and the console shows the live mesh — no image publishes any part of a credential.

| Client — Chats (desktop) | Client — Chats (phone width) | Client — Empresas (verified business) |
| :---: | :---: | :---: |
| ![Client chats at desktop width](docs/images/app-inbox-desktop.png) | ![Client chats at phone width](docs/images/app-inbox-mobile.png) | ![Client Empresas tab with a verified business card](docs/images/app-empresas.png) |

| Instant Clip (no install) | Admin — Operator Console | Admin — Card Studio |
| :---: | :---: | :---: |
| ![Instant Clip Smart Fallback](docs/images/app-instant-clip.png) | ![Admin Operator Console with the federated mesh](docs/images/admin-operator.png) | ![Admin Card Studio with a signed card and its dispatch status](docs/images/admin-studio.png) |

---

## 🌐 Multi-Service Ecosystem Architecture

This repository (`sonaraim`) is the **consolidated monorepo and coordinator** for the Sonaraim ecosystem: it tracks all five service codebases directly under [`sonaraim-protocol/`](sonaraim-protocol/), [`sonaraim-node/`](sonaraim-node/), [`sonaraim-b2b/`](sonaraim-b2b/), [`sonaraim-admin/`](sonaraim-admin/), and [`sonaraim-app/`](sonaraim-app/) (alongside their standalone GitHub mirrors), plus the global [`/.kiro/`](.kiro/) specs/steering/hooks, cross-service contracts, and Playwright E2E suite.

| Service | What it does | Stack (as built) | Repository & docs | Live endpoint |
| :--- | :--- | :--- | :--- | :--- |
| **[`sonaraim`](https://github.com/alfonsodg/sonaraim)** *(this repo)* | Coordinates the ecosystem: cross-service contracts, card schemas, Docker Compose orchestration, Nginx TLS templates, Prometheus alerts, backup scripts and the E2E suite. | Markdown, JSON Schema, Docker Compose, Nginx | [README](README.md) · [docs/](docs/) | — |
| **[`sonaraim-protocol`](https://github.com/alfonsodg/sonaraim-protocol)** | Defines the wire: Sealed Sender envelopes, Ed25519/X25519/ChaCha20-Poly1305 primitives behind one `CryptoProvider` seam, JCS card signing, OPRF/PSI, and the card schema with canonical test vectors. It is a library — no server, no storage, no client. | Rust 2021 (`cdylib` + `rlib`), WASM bridge, TypeScript, JSON Schema | [README](sonaraim-protocol/README.md) · [docs/](sonaraim-protocol/docs/) | Library — no public endpoint |
| **[`sonaraim-node`](https://github.com/alfonsodg/sonaraim-node)** | Relays sealed envelopes through per-DID mailboxes, keeps the Key Transparency Merkle log, gossips signed tree heads over UDP, federates with peer nodes over HTTP, and queues on Valkey with a durable WAL. It never sees plaintext and never learns who messages whom. | Rust (custom HTTP/1.1, UDP gossip, `rustls`, WAL, Valkey RESP) | [README](sonaraim-node/README.md) · [docs/](sonaraim-node/docs/) | [`nodesonar.apulab.info`](https://nodesonar.apulab.info/health) |
| **[`sonaraim-b2b`](https://github.com/alfonsodg/sonaraim-b2b)** | Receives enterprise messages and cards, enforces the cryptographic consent gate, signs cards, adapts WhatsApp Cloud API payloads, dispatches to the node and falls back to Instant Clip links. | Rust 2024 std-only (HTTP/1.1 + TCP stream), JSONL snapshots, Valkey RESP | [README](sonaraim-b2b/README.md) · [docs/](sonaraim-b2b/docs/) | [`b2bsonar.apulab.info`](https://b2bsonar.apulab.info/health) |
| **[`sonaraim-admin`](https://github.com/alfonsodg/sonaraim-admin)** | Operator console (mesh telemetry, Merkle sync, KYB, peer and tenant provisioning) and the visual Card Studio that builds, signs and dispatches cards. | Node.js 22 ESM, server-rendered HTML + SSE | [README](sonaraim-admin/README.md) · [docs/](sonaraim-admin/docs/) | [`adminsonar.apulab.info`](https://adminsonar.apulab.info/login) |
| **[`sonaraim-app`](https://github.com/alfonsodg/sonaraim-app)** | The client: Passkey login, WhatsApp-style Dual Inbox with `Chats` / `Empresas`, message dispatch to the node, signed cards, one-tap consent revocation, Instant Clip, plus the React Native mobile app. | Node.js 22 ESM (web client), React Native (Expo 51) mobile | [README](sonaraim-app/README.md) · [docs/](sonaraim-app/docs/) | [`alice.sonaraim.apulab.info`](https://alice.sonaraim.apulab.info/login) · [`bob.sonaraim.apulab.info`](https://bob.sonaraim.apulab.info/login) |

---

## 🏗️ System Topology & Data Flow

The following ASCII diagram illustrates the interaction between end users, enterprise systems, edge infrastructure, and decentralized mesh nodes:

```text
+-----------------------------------------------------------------------------------+
|                           SONARAIM ECOSYSTEM TOPOLOGY                             |
+-----------------------------------------------------------------------------------+
|                                                                                   |
|  [B2C Mobile & Web Clients]                [Enterprise & B2B Backends]            |
|  - iOS & Android (React Native Expo 51)    - CRM Systems (Chatwoot, Zendesk, etc) |
|  - Desktop (Tauri) / PWA                   - AI Agents & Webhook Automations      |
|  - Dual Inbox (Personal vs Services)       - WhatsApp Cloud API Migration callers |
|            |                                              |                       |
|            | TLS / HTTPS                                  | REST / Webhooks       |
|            v                                              v                       |
|  +-----------------------------------------------------------------------------+  |
|  |                            EDGE REVERSE PROXY                               |  |
|  |             (Nginx + Certbot TLS + Rate Limiting + Health Router)           |  |
|  +-------------------------------------+---------------------------------------+  |
|                                        |                                          |
|                +-----------------------+----------------------+                   |
|                |                                              |                   |
|                v                                              v                   |
|  +---------------------------+              +----------------------------------+  |
|  |     sonaraim-node         |              |          sonaraim-b2b            |  |
|  |  (Core Relay & Ledger)    |              |     (Enterprise E2EE Bridge)     |  |
|  |                           |  Submits     |                                  |  |
|  | * libp2p + QUIC Mesh      |<-------------| * WhatsApp Cloud API Adapter     |  |
|  | * Ephemeral Sealed Queues |  Envelopes   | * Cryptographic Consent Gate     |  |
|  | * Key Transparency Merkle |              | * Smart Fallback Engine          |  |
|  | * UDP Gossip Transport    |              | * Signed Card Generator          |  |
|  | * Blind PSI Discovery     |              | * Zero-Markup Billing Ledger     |  |
|  +-------------+-------------+              +-----------------+----------------+  |
|                ^                                              |                   |
|                |                                              |                   |
|                | Telemetry / Peer Mgmt                        | Dispatch / Quota  |
|                +-----------------------+----------------------+                   |
|                                        |                                          |
|                                        v                                          |
|                     +------------------------------------+                        |
|                     |          sonaraim-admin            |                        |
|                     |  (Dual-Console Web Application)    |                        |
|                     |                                    |                        |
|                     | * Node Operator Mesh Telemetry     |                        |
|                     | * Verifiable did:web KYB Auditor   |                        |
|                     | * Visual Sonaraim Card Studio      |                        |
|                     | * Tenant Quota & Key Rotation      |                        |
|                     +------------------------------------+                        |
|                                                                                   |
|  SHARED FOUNDATION:                                                               |
|  - sonaraim-protocol: RFC 9420 OpenMLS, Sealed Envelopes, Card Schemas            |
|  - configs/schemas: Strict 2020-12 Declarative Sonaraim Card validation           |
|  - deploy/compose: Multi-service container orchestration with zero-downtime       |
+-----------------------------------------------------------------------------------+
```

> [!NOTE]
> For interactive Mermaid sequence diagrams, group ratchet state transitions, and WebRTC calling topologies, see [docs/DIAGRAMS.md](docs/DIAGRAMS.md).

---

## 🔐 Core Architectural Pillars

1. **Dual-Plane Decentralization (Speed without Blockchain Bottlenecks)**:
   - **Data Plane (`sonaraim-node`)**: Real-time message routing runs over a `libp2p` QUIC/WebTransport mesh with sub-50ms latency, MLS group ratcheting, and S3-compatible client-encrypted blob storage. No message ever waits for blockchain block finality or pays per-message gas fees.
   - **Control Plane (Identity & Governance)**: Enterprise identities (`did:web` / `did:sonaraim`), public key packages, and revocation certificates are recorded in a verifiable **Merkle Tree Key Transparency Log** synchronized across validator nodes, with optional periodic state-root anchoring to low-cost L2 networks.
2. **Enterprise E2EE Termination Bridge**:
   - In B2C chats, encryption is strictly device-to-device. In B2B channels where support agents and stateless AI webhooks collaborate, the user encrypts against the verified organization's public key, and the organization's isolated **Enterprise Bridge** (`sonaraim-b2b` or sovereign on-premise node) terminates MLS and dispatches clean, signed JSON/gRPC payloads to internal systems.
3. **Cryptographic Consent & Anti-Spam Governance**:
   - Transactional and user-initiated service messages are unlimited under flat-rate plans. Proactive promotional campaigns require a **Cryptographic Consent Token** signed by the user's device, which can be revoked with a single swipe—enforced at the relay node level.
4. **Zero-HTML Native Declarative Cards (`Sonaraim Cards`)**:
   - Interactive experiences are defined via strict, cryptographically signed JSON schemas ([configs/schemas/sonaraim-card.schema.json](configs/schemas/sonaraim-card.schema.json)) and rendered using native OS primitives—eliminating WebView XSS, UI spoofing, and phishing vectors.
5. **Production Infrastructure & Observability**:
   - Edge reverse-proxy with system Nginx, TLS termination via Certbot, Prometheus service alerts (`configs/prometheus/alerts.yml`), and automated database/WAL volume backups (`deploy/scripts/backup-sonaraim.sh`).
6. **Milestone 14 WhatsApp-Parity Mobile Client & LiveKit SFU Calling**:
   - Fully featured sovereign mobile client in `sonaraim-app/mobile` built with React Native and Expo SDK 51, providing EAS native build automation (`eas.json`), client-side AES-256-GCM multimedia encryption, MLS ratcheted group messaging, emoji reactions, quote replies, typing indicators, delivery/read receipts, 24h ephemeral status/stories, and blind push token registration.
   - Optional dedicated LiveKit SFU service orchestrated via `docker compose --profile calls up -d` for end-to-end encrypted WebRTC audio and video calling rooms.

---

## 🧩 Repository Structure

```text
sonaraim/
├── configs/                # Shared service, reverse-proxy, and monitoring templates
│   ├── nginx/              # Nginx TLS reverse-proxy template (sonaraim.conf.template)
│   ├── prometheus/         # Prometheus alerting rules (alerts.yml)
│   └── schemas/            # Formal Sonaraim Card JSON Schema (2020-12)
├── debug/                  # Local debugging artifacts and screenshots (gitignored)
├── deploy/                 # Deployment orchestration manifests and scripts
│   ├── compose/            # Multi-service Docker Compose definitions
│   ├── helm/               # Kubernetes Helm chart templates
│   └── scripts/            # Automated backup script (backup-sonaraim.sh)
├── docs/                   # Comprehensive English documentation suite
│   ├── ARCHITECTURE.md     # System design, 6 services, and ASCII diagrams
│   ├── API.md              # B2B REST/gRPC API, WhatsApp adapter, and P2P RPC specs
│   ├── CONFIGURATION.md    # Environment variable and zero-hardcode config reference
│   ├── DEPLOYMENT.md       # Anti-destruction contract, DNS, and surgical updates
│   ├── DIAGRAMS.md         # Mermaid architecture, sequence, and state diagrams
│   ├── GLOSSARY.md         # Ubiquitous domain language and cryptographic terms
│   ├── INSTALL.md          # Setup, multi-repo checkout, and orchestration guide
│   └── STANDARDS.md        # Engineering, TDD, security, and git workflow standards
├── reference/              # Formal schemas (Sonaraim Card JSON Schema, OpenAPI, Proto)
├── samples/                # Sample environment files and interactive card payloads
├── src/                    # Coordinator validation scripts and contract runners
├── tests/                  # Cross-service integration and schema contract tests
├── CODE_OF_CONDUCT.md      # Contributor Covenant v2.1
├── CONTRIBUTING.md         # Development, TDD & git workflow guide
├── LICENSE                 # Apache License 2.0
├── REMOTE.md               # Deployment host coordinates (gitignored/untracked)
└── SECURITY.md             # Ecosystem security policy & zero-trust model
```

---

## 📄 Documentation Catalog

- **[Architecture Specification](docs/ARCHITECTURE.md)** — In-depth design of the 6 services, React Native mobile client, P2P MLS transport, Key Transparency log, and Enterprise E2EE Bridge.
- **[Ecosystem Comparison](docs/COMPARISON.md)** — Detailed comparison tables: Sonaraim vs. WhatsApp, Telegram, Signal, Matrix, Session, XMPP, and Slack/MS Teams.
- **[Visual Diagrams (Mermaid)](docs/DIAGRAMS.md)** — End-to-end topology, sequence, and state diagrams.
- **[API & Protocol Reference](docs/API.md)** — B2B Gateway endpoints, WhatsApp migration adapter, and Relay Node APIs.
- **[Configuration Guide](docs/CONFIGURATION.md)** — Complete environment variable catalog across all services and infrastructure components.
- **[Deployment & Anti-Destruction Contract](docs/DEPLOYMENT.md)** — Docker Compose orchestration, Nginx reverse proxy, Certbot TLS, Prometheus alerts, and backup procedures.
- **[Installation & Orchestration](docs/INSTALL.md)** — Local workstation setup, prerequisites, and quality gate commands.
- **[Engineering Standards](docs/STANDARDS.md)** — Mandatory coding, testing (TDD), security, and CI/CD rules.
- **[Domain Glossary](docs/GLOSSARY.md)** — Canonical definitions of domain, protocol, and cryptographic terminology.

---

## 📜 License

Licensed under the Apache License, Version 2.0. See [LICENSE](LICENSE) for details.

Copyright 2026 Sonaraim Contributors.
