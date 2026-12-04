# Spec 01 — Protocol, Audited Cryptography & Cross-Runtime Wire Codec (`sonaraim-protocol`)

## 1. Overview

`sonaraim-protocol` defines the cryptographic primitives, declarative `SonaraimCard` validator, `SealedEnvelope` sender-privacy framing, `SNR1` binary wire codec, verifiable 2HashDH OPRF contact discovery, and WebAssembly/TypeScript bindings shared across Rust and Node.js services.

## 2. Requirements (EARS Format)

- **REQ-01 (Ed25519 JCS Card Signing)**: WHEN a merchant signs a `SonaraimCard`, THE protocol SHALL serialize the card using RFC 8785 JCS escaping (`src/jcs.rs`) prefixed with `sonaraim-jcs-v1:` and sign/verify it using RFC 8032 Ed25519 (`ed25519-dalek` v3) via `CryptoProvider`.
- **REQ-02 (Sealed Sender Confidentiality)**: WHEN sealing a message envelope for a recipient mailbox, THE protocol SHALL perform an ephemeral-static X25519 Diffie-Hellman key agreement (`x25519-dalek` v3), derive a 32-byte key via HKDF-SHA256, and encrypt the payload with ChaCha20-Poly1305 (`chacha20poly1305` v0.10) so no observer with only the recipient public key and `mailbox_id` can decrypt it.
- **REQ-03 (Zero-HTML Card Validation)**: WHEN validating a `SonaraimCard`, THE protocol SHALL reject any payload containing `<`, `>`, `javascript:`, `data:`, `vbscript:`, unknown component types, or unverified DID schemes (`did:web:` / `did:sonaraim:` required).
- **REQ-04 (Epoch Ratchet & Zeroization)**: WHEN a group advances its epoch or executes a post-compromise recovery ratchet (`force_recovery_ratchet`), THE protocol SHALL derive the next epoch secret via HKDF-SHA256, update the deterministic SHA-256 transcript digest, and zeroize purged key material (`zeroize`).
- **REQ-05 (Verifiable 2HashDH OPRF PSI)**: WHEN performing private contact discovery, THE protocol SHALL blind elements over ristretto255 (`curve25519-dalek` v5) and verify server evaluations with Chaum-Pedersen DLEQ proofs (`src/oprf.rs`) without exposing `server_secret` to the client.
- **REQ-06 (Cross-Runtime Vectors & WASM Bridge)**: THE protocol SHALL export deterministic JSON test vectors (`tests/vectors/v1.json`) verified by Node.js WebCrypto (`scripts/verify-vectors.mjs`) and expose a JSON/WASM bridge (`src/wasm_bridge.rs`, `ts/sonaraim-wire.d.ts`).
