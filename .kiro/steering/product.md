# Sonaraim Product Steering — Sovereign Messaging & Verifiable Commerce

## Vision & Category (Kiroween — Frankenstein)

Sonaraim stitches together historically incompatible architectural worlds into a single verifiable messaging and commerce ecosystem:

1. **Decentralized P2P & Cryptographic Identity (`did:sonaraim:` + `did:web:`)** with an append-only SHA-256 Merkle Key Transparency log and Ed25519-signed tree heads (`SignedTreeHead`).
2. **Cryptographic Dual-Inbox Isolation**: personal peer-to-peer messages (`did:sonaraim:`) and verified enterprise service channels (`did:web:`) are separated at the cryptographic router boundary before rendering.
3. **Zero-HTML Declarative Cards**: merchants send Ed25519-signed JSON cards (`sonaraim-jcs-v1`) rendered exclusively through native/SSR declarative primitives — banning HTML, `<script>`, `<iframe>`, and `javascript:` URIs.
4. **Zero-Message-Tax Enterprise Gateway (`sonaraim-b2b`)**: 1-click WhatsApp Cloud API compatibility, cryptographic `ConsentToken` anti-spam enforcement, Smart Fallback to Instant Web Clips (`/c/:token`), and incremental AI Agent TCP/JSON streaming.
5. **Passkey WebAuthn COSE Authentication & Zero-Knowledge Vault**: session gates backed by Ed25519 COSE verification and AES-256-GCM encrypted vault snapshots derived via HKDF-SHA256.

## Core Product Invariants

- **Trust Boundary Before Rendering**: a `did:web:` sender can never route into the `PERSONAL` stream, and an unconsented or revoked merchant token is rejected at the gateway and client router.
- **Revocable 1-Tap Consent**: every service card exposes immediate cryptographic consent revocation (`POST /inbox/consent/revoke` and `POST /v1/consents/revoke`).
- **Verifiable Receipts**: every user action on a declarative card produces a signed action manifest and returns a deterministic cryptographic receipt (`rcpt_*`).
