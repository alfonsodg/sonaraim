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
| **Demo entry page (both clients)** | `https://sonaraim.apulab.info/demo` | Single URL that links Alice (node 1) and Bob (federated node 2), the DID each signs in with, and the steps that prove the federation |
| **B2C App & Instant Web Clip** | `https://alice.sonaraim.apulab.info` (alias `https://sonaraim.apulab.info`) | `/health` (`200 OK`), `/login` (Passkey WebAuthn UI), `/c/kiroween-live-demo` (Interactive Instant Clip) |
| **Admin & Visual Card Studio** | `https://adminsonar.apulab.info` | `/health` (`200 OK`), `/login` (Zero-Trust Operator Sign-In → `/operator` & `/studio`) |
| **Core P2P & DID Relay Node** | `https://nodesonar.apulab.info` | `/health` (`200 OK` JSON with `kt_tree_head`), `/metrics` (Prometheus) |
| **Enterprise B2B Gateway** | `https://b2bsonar.apulab.info` | `/health` (`200 OK`), `/metrics` (Prometheus) |
| **Second Client (federated node 2)** | `https://bob.sonaraim.apulab.info` | `/health` (`200 OK`), `/login` (Passkey WebAuthn UI) — bound to `sonaraim-node-2`, so a message from the first client arrives only because the nodes federate |

*(Note for judges: the peer mesh between `sonaraim-node` and `sonaraim-node-2` is held in memory, so the nodes stop
replicating after a restart until `bash deploy/scripts/register-federation-peers.sh` runs again from the deployment
root. The demo video shows the federated flow with the peers registered.)*

*(Note for Devpost private testing instructions: copy `ADMIN_OPERATOR_TOKEN` from the sandbox `.env` into the Devpost private judge notes so judges can sign into `https://adminsonar.apulab.info/login` and test `/operator` and `/studio` live.)*

---

## 2. Demo Video File & < 3-Minute Narration Script (`52.37 s`)

- **Generated E2E Video Files** (single continuous screen take, recorded on the Sandbox with
  `tests/e2e/record-kiroween-video.mjs`):
  - `worktrees/kiroween-video/sonaraim-kiroween-demo.mp4` (H.264 `1600x900`, 30 fps, **52.37 s** / `00:52`, `1.7 MB`, ready for direct YouTube upload)
  - `worktrees/kiroween-video/sonaraim-kiroween-demo.webm` (`1600x900`, `1.5 MB`)
  - Verification frames: `worktrees/kiroween-video/frame-{1..10}-*.png`
- **What the video shows**: the animated stack architecture with the two federated nodes, the
  numbered communication sequence, then **our own web client side by side** — two real browser
  windows, Alice on node 1 and Bob on the federated node 2 — with one fast round of real P2P
  messages, the business card in the violet `Empresas` tab, a 1-tap revocation, and a live
  federation proof. No injected banners or badges: every client frame is the product UI.

### Voiceover / Caption Script (~52 sec)

- **0:00 – 0:11 | Scene 1 — Stack architecture and federation**
  > "Five services integrate through the relay hub — protocol crypto, the node, the B2B gateway, the console and the client — and two relay nodes federate, replicating envelopes and gossiping signed tree heads."
- **0:11 – 0:22 | Scene 2 — The communication sequence**
  > "Alice posts an encrypted envelope to node 1, node 1 replicates it to node 2, Bob pulls it from his node, and the reply travels back. A verified business sends a signed card through the B2B gateway, and Alice can revoke that consent in one tap."
- **0:22 – 0:35 | Scene 3 — Our client, side by side**
  > "Now it happens live in our own web client: Alice on node 1, Bob on the federated node 2. One message, one reply, both windows at the same time."
- **0:35 – 0:44 | Scene 4 — The business channel**
  > "The clinic's signed card lands in the violet Empresas tab — never in her chats. She revokes consent in one tap, gets a signed receipt, and her conversation is untouched."
- **0:44 – 0:52 | Scene 5 — Federation verified live**
  > "Bob's mailbox read from both nodes: the same envelopes, the same last envelope. That is the federation working."

## 3. Pre-Submission Verification Checklist

- [x] `git check-ignore -v .kiro/specs/01-protocol-crypto-wire/requirements.md` returns empty (exit code `1` — `.kiro/` is tracked at root).
- [x] `/.kiro/specs/` (6 module specs), `/.kiro/steering/` (4 steering guides), and `/.kiro/hooks/` (4 automated hooks) are tracked in `alfonsodg/sonaraim`.
- [x] `KIRO_USAGE.md` documents Kiro Specs, Steering, Hooks, MCPs, and Cross-Runtime Vector Testing.
- [x] All 5 service codebases (`sonaraim-protocol`, `sonaraim-node`, `sonaraim-b2b`, `sonaraim-admin`, `sonaraim-app`) are consolidated on `main` in `alfonsodg/sonaraim` and promoted to `main` on their standalone mirrors.
- [x] `node --test tests/contracts.test.mjs` and Playwright E2E suite (`tests/e2e/`) pass 100%.
