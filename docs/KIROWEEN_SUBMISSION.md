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

## 2. Demo Video File & < 3-Minute Narration Script (`85.17 s`)

- **Generated E2E Video Files**:
  - `worktrees/kiroween-video/sonaraim-kiroween-demo.mp4` (H.264 `1280x720`, 30 fps, **85.17 s** / `01:25`, `4.1 MB`, ready for direct YouTube upload)
  - `worktrees/kiroween-video/sonaraim-kiroween-demo.webm` (`1280x720`, `6.2 MB`)
  - Verification frames: `worktrees/kiroween-video/frame-{1,2,3,4}.png`

### Voiceover / Caption Script (~1 min 25 sec)

- **0:00 – 0:09 | Prelude — Live Rust P2P Relay & B2B Gateway Health**
  > "Sonaraim stitches together a Rust P2P relay and Merkle Key Transparency node, audited Ed25519/X25519/ChaCha20 cryptography, a WhatsApp-compatible B2B gateway, and a Zero-HTML Dual-Inbox client."
- **0:09 – 0:28 | Scene 1/4 — Client 1 (`did:sonaraim:alice-demo`) Passkey Sign-In & P2P Dispatch to Bob**
  > "Client 1, Alice, signs in at `sonaraim.apulab.info/login` using a real WebCrypto Ed25519 COSE Passkey ceremony. Landing in her sovereign Dual Inbox, Alice sends an end-to-end encrypted P2P message (`Hey Bob! Live E2EE P2P message from Alice over Sonaraim relay.`) to `did:sonaraim:bob-demo` via `sonaraim-node`."
- **0:28 – 0:48 | Scene 2/4 — Client 2 (`did:sonaraim:bob-demo`) Receives Alice's Message & Replies P2P**
  > "Switching to Client 2, Bob signs in with his own Passkey and opens his Dual Inbox. Alice's encrypted message is waiting in his `Personal Stream`. Bob replies directly to `did:sonaraim:alice-demo` (`Loud and clear Alice! Bob replying P2P with Sealed Sender privacy.`)."
- **0:48 – 1:05 | Scene 3/4 — Control Plane & Visual Card Studio (`adminsonar.apulab.info`)**
  > "Meanwhile, in the Zero-Trust Operator & Card Studio console, a verified clinic (`did:web:clinic.example.com`) builds, signs, and dispatches a Zero-HTML declarative card (`Kiroween Lab Results & Appointment`) to `did:sonaraim:alice-demo` with 0% per-message markup."
- **1:05 – 1:25 | Scene 4/4 — Alice's Dual Inbox: Bob's P2P Reply (`Personal Stream`) + Clinic Card (`Verified Services`) & 1-Tap Revocation**
  > "Back in Alice's Dual Inbox, both worlds meet without ever mixing trust surfaces: Bob's P2P reply appears in her `Personal Stream` on the left, while the clinic's signed card renders natively in `Verified Services` in the center — where Alice can confirm in one tap or immediately revoke cryptographic consent."

---

## 3. Pre-Submission Verification Checklist

- [x] `git check-ignore -v .kiro/specs/01-protocol-crypto-wire/requirements.md` returns empty (exit code `1` — `.kiro/` is tracked at root).
- [x] `/.kiro/specs/` (6 module specs), `/.kiro/steering/` (4 steering guides), and `/.kiro/hooks/` (4 automated hooks) are tracked in `alfonsodg/sonaraim`.
- [x] `KIRO_USAGE.md` documents Kiro Specs, Steering, Hooks, MCPs, and Cross-Runtime Vector Testing.
- [x] All 5 service codebases (`sonaraim-protocol`, `sonaraim-node`, `sonaraim-b2b`, `sonaraim-admin`, `sonaraim-app`) are consolidated on `main` in `alfonsodg/sonaraim` and promoted to `main` on their standalone mirrors.
- [x] `node --test tests/contracts.test.mjs` and Playwright E2E suite (`tests/e2e/`) pass 100%.
