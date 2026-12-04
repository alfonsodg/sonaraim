# Spec 05 — Sovereign B2C Dual-Inbox, Zero-HTML Clip & Mobile Client (`sonaraim-app`)

## 1. Overview

`sonaraim-app` delivers the B2C client experience across two runtimes: a zero-dependency Node.js 22 Instant Web / PWA server (`src/`) and a React Native / Expo SDK 51 mobile application (`mobile/`).

## 2. Requirements (EARS Format)

- **REQ-01 (Cryptographic Dual-Inbox Router & 1-Tap Consent Revocation)**: WHEN routing incoming envelopes, THE client SHALL route `did:sonaraim:` senders to `PERSONAL` and `did:web:` senders with a valid, non-revoked `ConsentToken` to `SERVICES` (`src/dualInbox.mjs`), rejecting unconsented traffic and supporting 1-tap revocation (`POST /inbox/consent/revoke`).
- **REQ-02 (Zero-HTML Card Renderer & Signed User Actions)**: WHEN rendering a `SonaraimCard` or Instant Web Clip (`GET /c/:token`, `POST /c/:token/act`), THE client SHALL verify the merchant Ed25519 signature over the canonical JSON preimage, reject any HTML/script/unsafe URI, sign user actions with Ed25519, and return a verifiable receipt (`rcpt_*`).
- **REQ-03 (Real WebAuthn COSE Passkey Verification & Session Binding)**: WHEN authenticating `/inbox` or `POST /inbox/messages`, THE server SHALL verify the WebAuthn challenge, origin, RP-ID hash, user-presence flag, signature counter, and Ed25519 COSE signature (`src/webauthnCose.mjs`, `src/passkeySession.mjs`), bind `senderDid` to the authenticated session, and gate device-pairing redemption with rate limiting (`src/phonePairing.mjs`).
- **REQ-04 (Zero-Knowledge Vault, Verified Directory & Installable PWA)**: THE server SHALL expose HKDF-SHA256 + AES-256-GCM vault seal/open routes (`POST /api/vault/seal`, `/api/vault/open`), a verified `did:web:` service directory (`GET /directory`), and a full PWA manifest with icons (`/icon-192.png`, `/icon-512.png`) and offline Service Worker (`/sw.js`).
- **REQ-05 (Mobile E2EE Media Pointers, Quick-Crypto Gate & Push Deep-Links)**: THE Expo mobile app SHALL install `react-native-quick-crypto` (`1.1.10`) at the entrypoint with a fail-loud WebCrypto readiness gate (`ensureCryptoReady`), transmit and decrypt AES-256-GCM `mediaPointer` attachments over P2P envelopes, route acquired blind push tokens into `registerPushToken`, and react to post-mount notification deep-links.
