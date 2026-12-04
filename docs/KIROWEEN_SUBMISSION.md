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

## 2. Demo Video File & < 3-Minute Narration Script (`130.87 s`)

- **Generated E2E Video Files** (single continuous screen take, recorded on the Sandbox with
  `tests/e2e/record-kiroween-video.mjs`):
  - `worktrees/kiroween-video/sonaraim-kiroween-demo.mp4` (H.264 `1600x900`, 30 fps, **130.87 s** / `02:10`, `2.9 MB`, ready for direct YouTube upload)
  - `worktrees/kiroween-video/sonaraim-kiroween-demo.webm` (`1600x900`, `3.1 MB`)
  - Verification frames: `worktrees/kiroween-video/frame-{1..10}-*.png`
- **What the video shows**: the stack architecture with the two federated nodes, the numbered
  communication sequence, then **two live clients on two different relays** (`sonaraim.apulab.info`
  on node 1 and `sonaraim.apulab.info:8443` on node 2) exchanging messages through federation, the
  business card in the `Empresas` tab, the 1-tap revocation, and a live federation proof.

### Voiceover / Caption Script (~2 min 10 sec)

- **0:00 – 0:20 | Scene 1 — Stack architecture and federation**
  > "This is the Sonaraim stack. One TLS edge fronts five services that integrate through the relay: the protocol crates provide the audited cryptography, the node stores mailboxes and signs Key Transparency heads, the B2B gateway signs business cards, the console observes, and the client renders. Below, two relay nodes federate — envelopes replicate over HTTP and signed tree heads gossip over UDP."
- **0:20 – 0:40 | Scene 2 — The communication sequence**
  > "Here is the path of one message. Alice posts an encrypted envelope to node 1, node 1 replicates it to node 2, and Bob — whose client is bound to node 2 — pulls it. The reply travels back the same way. A verified business sends a signed card through the B2B gateway, and Alice can revoke that consent in one tap."
- **0:40 – 0:52 | Scene 3 — Two clients sign in on two different nodes**
  > "Now it happens live. Alice signs in on node 1, Bob on the federated node 2."
- **0:52 – 1:33 | Scene 4 — The conversation across the federation**
  > "Alice writes, Bob refreshes and the message is there — received on node 2 through federation. Bob replies, Alice receives it on node 1, and they go back and forth."
- **1:33 – 1:50 | Scene 5 — The business channel**
  > "A verified clinic sends a signed Zero-HTML card. Alice opens the Empresas tab and it is there, cryptographically separated from her chats. She revokes consent in one tap and gets a signed receipt — her chats stay untouched."
- **1:50 – 2:10 | Scene 6 — Federation verified live**
  > "Finally, Bob's mailbox read from both nodes: four envelopes on node 1, four envelopes on node 2, same last envelope. That is the federation working."

---

## 3. Pre-Submission Verification Checklist

- [x] `git check-ignore -v .kiro/specs/01-protocol-crypto-wire/requirements.md` returns empty (exit code `1` — `.kiro/` is tracked at root).
- [x] `/.kiro/specs/` (6 module specs), `/.kiro/steering/` (4 steering guides), and `/.kiro/hooks/` (4 automated hooks) are tracked in `alfonsodg/sonaraim`.
- [x] `KIRO_USAGE.md` documents Kiro Specs, Steering, Hooks, MCPs, and Cross-Runtime Vector Testing.
- [x] All 5 service codebases (`sonaraim-protocol`, `sonaraim-node`, `sonaraim-b2b`, `sonaraim-admin`, `sonaraim-app`) are consolidated on `main` in `alfonsodg/sonaraim` and promoted to `main` on their standalone mirrors.
- [x] `node --test tests/contracts.test.mjs` and Playwright E2E suite (`tests/e2e/`) pass 100%.
