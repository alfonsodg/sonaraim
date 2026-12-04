# Sonaraim Repository Structure Steering

## Consolidated Monorepo & Service Mirror Layout

```text
sonaraim/
├── .kiro/                        # Kiro spec-driven development, steering & hooks
│   ├── specs/                    # Requirements, design & task breakdowns per module
│   ├── steering/                 # Product, architecture, security & workflow rules
│   └── hooks/                    # Automated quality, lint & contract enforcement hooks
├── KIRO_USAGE.md                 # Detailed write-up of how Kiro built Sonaraim
├── configs/                      # Card JSON Schema 2020-12, Nginx TLS, Prometheus alerts
├── deploy/                       # Parameterized Docker Compose & automated backup scripts
├── docs/                         # Architecture, API, Configuration, Deployment, Diagrams
├── samples/                      # Validated sample Sonaraim Cards & .env.example
├── src/                          # Coordinator JSON Schema & anti-XSS contract validator
├── tests/                        # Cross-service contracts.test.mjs & Playwright tests/e2e/
├── sonaraim-protocol/            # Rust crate + WASM/TS bridge for crypto, wire & cards
├── sonaraim-node/                # Rust P2P UDP gossip, DID Merkle log & durable relay node
├── sonaraim-b2b/                 # Rust Enterprise B2B gateway, WhatsApp adapter & AI stream
├── sonaraim-admin/               # Node.js 22 Zero-Trust Operator Console & Visual Card Studio
└── sonaraim-app/                 # Node.js 22 Dual-Inbox Web/Clip server + Expo SDK 51 mobile app
```

## Boundary Rules

- Schema changes in `configs/schemas/sonaraim-card.schema.json` must remain synchronized with `sonaraim-protocol/src/card.rs`, `sonaraim-admin/src/cardStudio.mjs`, and `sonaraim-app/src/cardRenderer.mjs`.
- Diagrams use Mermaid syntax exclusively inside `docs/DIAGRAMS.md` files; `ARCHITECTURE.md` files use prose and tables.
- Build caches (`target/`, `node_modules/`, `test-results/`, `debug/`) are disposable and never committed.
