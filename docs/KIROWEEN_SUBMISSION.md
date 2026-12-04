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

## 2. Demo Video File & < 3-Minute Narration Script (`93.37 s`)

- **Generated E2E Video Files** (single continuous screen take, recorded on the Sandbox with
  `tests/e2e/record-kiroween-video.mjs`):
  - `worktrees/kiroween-video/sonaraim-kiroween-demo.mp4` (H.264 `1600x900`, 30 fps, **93.37 s** / `01:33`, `2.2 MB`, ready for direct YouTube upload)
  - `worktrees/kiroween-video/sonaraim-kiroween-demo.webm` (`1600x900`, `2.5 MB`)
  - Verification frames: `worktrees/kiroween-video/frame-{1..10}-*.png`
- **What the video shows**: it opens with a plain "how a message travels" flow diagram (three
  flows, one line per node) and then cuts to **two real, independent browser windows side by
  side** running the WhatsApp-style client (`CLIENT 1 · ALICE` left, `CLIENT 2 · BOB` right)
  and exchanging live P2P messages through `sonaraim-node`.

### Voiceover / Caption Script (~1 min 33 sec)

- **0:00 – 0:15 | Scene 1 — How a message travels**
  > "Sonaraim has four live services behind one TLS edge. A message goes from Alice's client to the relay and on to Bob's client, end-to-end encrypted. A verified business sends a signed card through the same relay, but it lands in a separate stream. And Alice can revoke that consent in one tap."
- **0:15 – 0:27 | Scene 2 — Two clients sign in side by side**
  > "Here are the two clients, side by side. Alice on the left and Bob on the right each sign in with a Passkey and land in their own chat list."
- **0:27 – 1:10 | Scene 3 — The conversation**
  > "Alice writes to Bob's DID and sends. Bob refreshes and the message arrives in his chat. Bob replies, Alice receives it, and they go back and forth — every bubble you see is a real envelope relayed by the Rust node."
- **1:10 – 1:22 | Scene 4 — A business card in a separate tab**
  > "Meanwhile a verified clinic sends a signed Zero-HTML card. Alice opens the Empresas tab and there it is, with its own actions, never mixed into her chats."
- **1:22 – 1:28 | Scene 5 — 1-tap revocation**
  > "Alice revokes consent in one tap and gets a signed receipt."
- **1:28 – 1:33 | Scene 6 — Chats untouched**
  > "Back in her chats, nothing was lost: the conversation with Bob is exactly as it was."

---

## 3. Pre-Submission Verification Checklist

- [x] `git check-ignore -v .kiro/specs/01-protocol-crypto-wire/requirements.md` returns empty (exit code `1` — `.kiro/` is tracked at root).
- [x] `/.kiro/specs/` (6 module specs), `/.kiro/steering/` (4 steering guides), and `/.kiro/hooks/` (4 automated hooks) are tracked in `alfonsodg/sonaraim`.
- [x] `KIRO_USAGE.md` documents Kiro Specs, Steering, Hooks, MCPs, and Cross-Runtime Vector Testing.
- [x] All 5 service codebases (`sonaraim-protocol`, `sonaraim-node`, `sonaraim-b2b`, `sonaraim-admin`, `sonaraim-app`) are consolidated on `main` in `alfonsodg/sonaraim` and promoted to `main` on their standalone mirrors.
- [x] `node --test tests/contracts.test.mjs` and Playwright E2E suite (`tests/e2e/`) pass 100%.
