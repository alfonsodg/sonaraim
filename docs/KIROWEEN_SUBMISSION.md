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

## 2. Demo Video File & < 3-Minute Narration Script (`96.43 s`)

- **Generated E2E Video Files** (single continuous screen take, recorded on the Sandbox with
  `tests/e2e/record-kiroween-video.mjs`):
  - `worktrees/kiroween-video/sonaraim-kiroween-demo.mp4` (H.264 `1600x900`, 30 fps, **96.43 s** / `01:36`, `3.1 MB`, ready for direct YouTube upload)
  - `worktrees/kiroween-video/sonaraim-kiroween-demo.webm` (`1600x900`, `3.7 MB`)
  - Verification frames: `worktrees/kiroween-video/frame-{1..9}-*.png`
- **What the video shows**: it opens with the live node topology + node configuration diagram and
  then cuts to **two real, independent browser windows side by side** (`CLIENT 1 · ALICE` on the
  left, `CLIENT 2 · BOB` on the right) exchanging live P2P messages through `sonaraim-node`.

### Voiceover / Caption Script (~1 min 36 sec)

- **0:00 – 0:23 | Scene 1 — Live Node Topology & Node Configuration**
  > "This is the live Sonaraim mesh. One Nginx TLS 1.3 edge fronts four services: the Rust P2P relay with SHA-256 Merkle Key Transparency, the Rust B2B gateway for verified `did:web` businesses, the operator console, and the Dual Inbox client. On the right is the real node configuration: audited Ed25519, X25519 and ChaCha20-Poly1305 cryptography, the verifiable ristretto255 OPRF, envelope TTL, and masked secrets — all values read live from the running deployment."
- **0:23 – 0:35 | Scene 2 — Two Clients Sign In Side by Side (Passkey)**
  > "Now two independent clients, side by side. Alice on the left and Bob on the right each run a real WebCrypto Ed25519 COSE Passkey ceremony at `sonaraim.apulab.info/login` and land in their own sovereign Dual Inbox, with their own mailbox and their own session."
- **0:35 – 1:04 | Scene 3 — Live P2P Conversation Between the Two Clients**
  > "Alice sends an end-to-end encrypted message to Bob's DID. Bob refreshes his mailbox and the envelope is there in his Personal Stream. Bob replies, Alice refreshes and receives it — then a second round trip, all through the Rust relay, with each client visible at the same time."
- **1:04 – 1:30 | Scene 4 — Signed Zero-HTML B2B Card Lands in Alice's Dual Inbox**
  > "While they talk, a verified clinic dispatches a signed Zero-HTML card through the B2B gateway. It arrives in Alice's Verified Services stream — cryptographically separated from Bob's personal messages, which stay in her Personal Stream."
- **1:30 – 1:36 | Scene 5 — 1-Tap Consent Revocation With Receipt**
  > "Alice revokes consent in one tap. She gets a signed revocation receipt and her real mailbox stays intact."

---

## 3. Pre-Submission Verification Checklist

- [x] `git check-ignore -v .kiro/specs/01-protocol-crypto-wire/requirements.md` returns empty (exit code `1` — `.kiro/` is tracked at root).
- [x] `/.kiro/specs/` (6 module specs), `/.kiro/steering/` (4 steering guides), and `/.kiro/hooks/` (4 automated hooks) are tracked in `alfonsodg/sonaraim`.
- [x] `KIRO_USAGE.md` documents Kiro Specs, Steering, Hooks, MCPs, and Cross-Runtime Vector Testing.
- [x] All 5 service codebases (`sonaraim-protocol`, `sonaraim-node`, `sonaraim-b2b`, `sonaraim-admin`, `sonaraim-app`) are consolidated on `main` in `alfonsodg/sonaraim` and promoted to `main` on their standalone mirrors.
- [x] `node --test tests/contracts.test.mjs` and Playwright E2E suite (`tests/e2e/`) pass 100%.
