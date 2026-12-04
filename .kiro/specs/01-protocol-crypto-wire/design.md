# Design — `sonaraim-protocol`

## Architecture & Module Decomposition

1. **`src/crypto_provider.rs`**: Defines the `CryptoProvider` trait and `AuditedProvider` implementation (`ed25519-dalek`, `x25519-dalek`, `chacha20poly1305`, `hkdf`, `hmac`, `sha2`, `rand`, `zeroize`) plus `SecretBytes` with zeroize-on-drop and redacted `Debug`.
2. **`src/crypto.rs` & `src/jcs.rs`**: Thin public façade and RFC 8785 §3.2.2.3 string-escaping canonicalizer producing deterministic preimages for `SonaraimCard` signing.
3. **`src/envelope.rs`**: `SealedEnvelope` validator and X25519 + HKDF-SHA256 + ChaCha20-Poly1305 seal/open routines (`ephemeral_pub[32] || nonce[12] || ciphertext || tag[16]`).
4. **`src/card.rs` & `src/wire.rs`**: Declarative card model, anti-XSS validator, and `SNR1` big-endian length-prefixed binary wire codec.
5. **`src/mls_group.rs`, `src/keyring.rs` & `src/replay.rs`**: MLS-inspired symmetric group ratchet with epoch zeroization, `kid`-indexed key rotation ring with validity windows, and FIFO sliding-window anti-replay tracker.
6. **`src/oprf.rs` & `src/psi.rs`**: Verifiable 2HashDH OPRF over ristretto255 with Chaum-Pedersen DLEQ proofs and blinded set intersection.
7. **`src/wasm_bridge.rs` & `src/wasm.rs`**: Pure-Rust JSON bridge and optional `wasm-bindgen` exports consumed by TypeScript/Node.js (`ts/wire-bridge.test.mjs`).

## Verification Contract

- `cargo fmt --check && cargo clippy --all-targets -- -D warnings && cargo test` (13 test suites, 41+ assertions).
- `node scripts/verify-vectors.mjs tests/vectors/v1.json` (RFC 8032 Ed25519 + JCS preimage + crate version pins).
- `node --test ts/wire-bridge.test.mjs` (4/4 TypeScript/Node bridge tests).
