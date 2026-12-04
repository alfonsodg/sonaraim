# Kiroween 2026 Submission Guide & Demo Script — Sonaraim

| Field | Value |
| :--- | :--- |
| **Hackathon** | Kiroween 2026 (`https://kiroween.devpost.com/`) |
| **Category** | **Frankenstein** (*"Stitch together a chimera of technologies into one app"*) |
| **Project Title** | **Sonaraim — Sovereign Dual-Inbox Messaging & Zero-HTML Verifiable Commerce** |
| **Public GitHub Repository** | `https://github.com/alfonsodg/sonaraim` (consolidated monorepo with `/.kiro`, `KIRO_USAGE.md`, and all 5 services on `main`) |
| **License** | Apache-2.0 (`LICENSE` visible at root and across all modules) |

---

## 1. Live Deployed URLs (Verified HTTPS `200 OK`)

> **Important for Judges**: Use these exact apex domains (backed by Let's Encrypt TLS and Nginx rate-limiting on `sandbox-ud-ord`):

| Component | Live Public URL | Health & Public Entry |
| :--- | :--- | :--- |
| **B2C App & Instant Web Clip** | `https://sonaraim.apulab.info` | `/health` (`200 OK`), `/login` (Passkey WebAuthn UI), `/c/kiroween-live-demo` (Interactive Instant Clip) |
| **Admin & Visual Card Studio** | `https://adminsonar.apulab.info` | `/health` (`200 OK`), `/login` (Zero-Trust Operator Sign-In → `/operator` & `/studio`) |
| **Core P2P & DID Relay Node** | `https://nodesonar.apulab.info` | `/health` (`200 OK` JSON with `kt_tree_head`), `/metrics` (Prometheus) |
| **Enterprise B2B Gateway** | `https://b2bsonar.apulab.info` | `/health` (`200 OK`), `/metrics` (Prometheus) |

*(Note for Devpost private testing instructions: copy `ADMIN_OPERATOR_TOKEN` from the sandbox `.env` into the Devpost private judge notes so judges can sign into `https://adminsonar.apulab.info/login` and test `/operator` and `/studio` live.)*

---

## 2. Demo Video File & < 3-Minute Narration Script

- **Generated E2E Video Files**:
  - `worktrees/kiroween-video/sonaraim-kiroween-demo.mp4` (H.264 `1280x720`, ready for direct YouTube upload)
  - `worktrees/kiroween-video/sonaraim-kiroween-demo.webm`

### Voiceover / Caption Script (~1 min 45 sec)

- **0:00 – 0:20 | The Frankenstein Problem & Live Mesh Health**
  > "Every messaging app mixes personal chats and business notifications into a single trust surface, while charging businesses a per-message tax. Sonaraim stitches together a Rust P2P relay and Merkle Key Transparency node, audited Ed25519/X25519/ChaCha20 cryptography, a WhatsApp-compatible B2B gateway, and a Zero-HTML Dual-Inbox client. Here all four services are live over HTTPS."
- **0:20 – 0:50 | Zero-Trust Operator Console & Live SSE Telemetry (`adminsonar.apulab.info`)**
  > "Signing into the zero-dependency Node 22 Operator Console unlocks live Server-Sent Events telemetry from the Rust node and B2B gateway: P2P mesh status, the SHA-256 Merkle Key Transparency root hash, `did:web` KYB verification, and 1-click peer and tenant provisioning."
- **0:50 – 1:20 | Visual Card Studio — Building & Dispatching a Signed Zero-HTML Card**
  > "In the Visual Card Studio, a merchant builds a declarative JSON card. HTML, scripts, and iframes are banned at the protocol schema level. Submitting the form computes a canonical RFC 8785 JCS digest, signs it, and relays the sealed envelope live through `sonaraim-b2b` into `sonaraim-node` while masking the tenant API key in the DOM."
- **1:20 – 1:50 | Sovereign B2C Client — Passkey Gate, Instant Web Clip & Verifiable Receipt (`sonaraim.apulab.info`)**
  > "On the client side, `/inbox` is protected by a fail-closed WebAuthn COSE Passkey gate, separating `did:sonaraim:` personal chats from `did:web:` consented business services. Even without installing the mobile app, a user opens the Instant Web Clip at `/c/kiroween-live-demo`, executes the action in one tap, and receives a verifiable Ed25519 receipt — with 1-tap cryptographic consent revocation."

---

## 3. Pre-Submission Verification Checklist

- [x] `git check-ignore -v .kiro/specs/01-protocol-crypto-wire/requirements.md` returns empty (exit code `1` — `.kiro/` is tracked at root).
- [x] `/.kiro/specs/` (6 module specs), `/.kiro/steering/` (4 steering guides), and `/.kiro/hooks/` (4 automated hooks) are tracked in `alfonsodg/sonaraim`.
- [x] `KIRO_USAGE.md` documents Kiro Specs, Steering, Hooks, MCPs, and Cross-Runtime Vector Testing.
- [x] All 5 service codebases (`sonaraim-protocol`, `sonaraim-node`, `sonaraim-b2b`, `sonaraim-admin`, `sonaraim-app`) are consolidated on `main` in `alfonsodg/sonaraim` and promoted to `main` on their standalone mirrors.
- [x] `node --test tests/contracts.test.mjs` and Playwright E2E suite (`tests/e2e/`) pass 100%.
