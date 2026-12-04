# Tasks — `sonaraim-protocol`

- [x] **Task 1.1**: Initialize `SealedEnvelope`, `SonaraimCard` validator, and anti-XSS URI/component guards (`src/card.rs`, `src/envelope.rs`, `#1`).
- [x] **Task 1.2**: Implement `SNR1` binary wire codec and deterministic canonical test vector exporter (`src/wire.rs`, `#3`, `#5`).
- [x] **Task 1.3**: Implement `KeyRing` key rotation with `not_before`/`expires_at`/revocation and `ReplayWindow` anti-replay guard (`src/keyring.rs`, `src/replay.rs`, `#5`, `#6`).
- [x] **Task 1.4**: Replace simulated primitives with audited RustCrypto/dalek crates (`ed25519-dalek` v3, `x25519-dalek` v3, `chacha20poly1305`, `hkdf`, `hmac`, `sha2`, `zeroize`) and commit `Cargo.lock` (`#8`).
- [x] **Task 1.5**: Implement RFC 8785 JCS string escaping (`src/jcs.rs`) and cross-runtime Node.js WebCrypto vector verifier (`scripts/verify-vectors.mjs`, `#2`, `#8`).
- [x] **Task 1.6**: Add verifiable ristretto255 2HashDH OPRF with Chaum-Pedersen DLEQ proofs (`src/oprf.rs`) and WebAssembly/TypeScript wire bridge (`src/wasm_bridge.rs`, `ts/`, `#11`, `#12`).
- [x] **Task 1.7**: Isolate all cryptographic operations behind `CryptoProvider` (`src/crypto_provider.rs`) and document OpenMLS deferral boundaries (`#15`, `#17`).
