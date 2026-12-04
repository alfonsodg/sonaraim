# Design — `sonaraim-app`

## Architecture & Module Decomposition

1. **`src/dualInbox.mjs` & `src/cardRenderer.mjs`**: Cryptographic `PERSONAL` vs `SERVICES` stream classifier, `ConsentToken` registry, Ed25519 canonical card verifier, Zero-HTML component/action whitelist validator, and user action signer.
2. **`src/webauthnCose.mjs`, `src/passkeyRegistration.mjs`, `src/passkeySession.mjs` & `src/sessionCookie.mjs`**: Real COSE Ed25519 public-key parser, authenticatorData/clientDataJSON verifier, counter anti-replay tracker, and HMAC-SHA256 `HttpOnly` session cookies.
3. **`src/server.mjs`, `src/apiRoutes.mjs`, `src/clipRoutes.mjs`, `src/vaultRoutes.mjs`, `src/directoryRoutes.mjs` & `src/staticRoutes.mjs`**: Instant Web Clip routes (`/c/:token`, `POST /c/:token/act`), session-bound P2P messaging (`POST /inbox/messages`), ZK Vault seal/open endpoints, verified `did:web:` directory (`/directory`), and PWA static asset serving (`/icon-192.png`, `/icon-512.png`, `/sw.js`).
4. **`mobile/` (React Native / Expo SDK 51)**:
   - `mobile/cryptoPolyfill.js` & `mobile/src/cryptoUtils.js`: Entrypoint-only `react-native-quick-crypto` JSI installer and `ensureCryptoReady` guard.
   - `mobile/src/mediaCrypto.js`, `mobile/src/mediaComposerLogic.js` & `mobile/src/mailboxSync.js`: AES-256-GCM media encryption, presigned S3 upload, P2P `mediaPointer` transmission, and recipient-side download + SHA-256 integrity verification + decryption.
   - `mobile/src/groupManager.js`, `mobile/src/chatFeatures.js`, `mobile/src/statusStore.js` & `mobile/src/notificationHandler.js`: Group epoch ratchet, reactions/quotes/receipts, 24h ephemeral E2EE stories, blind push token registration, and deep-link tab routing (`mobile/src/tabState.js`).

## Verification Contract

- Web suite: `node --test tests/*.test.mjs` (35/35 tests passing).
- Mobile suite: `cd mobile && npm test` (68/68 tests passing).
- Live Sandbox verification on `https://sonaraim.apulab.info/health`, `/login`, `/c/:token`, `/manifest.webmanifest`, `/icon-192.png`, and `/sw.js`.
