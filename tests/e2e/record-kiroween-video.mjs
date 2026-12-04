#!/usr/bin/env node
/**
 * @fileoverview Records the Kiroween 2026 demo video as ONE continuous screen take:
 *
 *  1. **Node topology & live configuration diagram** (full screen, self-animating) built from the
 *     live `/health` payloads and the sandbox env file (secrets stay masked).
 *  2. **Two independent browser clients side by side** — Client 1 (`did:sonaraim:alice-live`) and
 *     Client 2 (`did:sonaraim:bob-live`) — signing in with WebCrypto Ed25519 COSE Passkeys and
 *     exchanging live P2P messages through `sonaraim-node`, plus a signed Zero-HTML B2B card
 *     arriving in Alice's `Verified Services` stream and a 1-tap consent revocation.
 *
 * The take is captured from a virtual X display (`Xvfb` + `ffmpeg x11grab`), so both client
 * windows are real, independent Chromium instances with their own cookie jars and URL bars.
 *
 * Run on the Sandbox host only:
 *   node tests/e2e/record-kiroween-video.mjs
 *
 * Requirements: `Xvfb`, `ffmpeg` (x11grab + libx264 + libvpx-vp9), Playwright Chromium, the live
 * deployment reachable at the hosts in `./hosts.mjs`, and an env file with
 * `NODE_API_AUTH_TOKEN`, `B2B_BOOTSTRAP_API_KEY`, and `ADMIN_OPERATOR_TOKEN`.
 */

import { chromium } from '@playwright/test';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { HOSTS } from './hosts.mjs';
import { buildDiagramHtml } from './demoDiagram.mjs';
import {
  highlightBanner,
  highlightCard,
  highlightMessage,
  highlightSelector,
  injectClientChrome,
  installClickRipple,
} from './demoClientChrome.mjs';

const SCREEN_W = Number(process.env.SCREEN_W ?? 1600);
const SCREEN_H = Number(process.env.SCREEN_H ?? 900);
const HALF_W = Math.floor(SCREEN_W / 2);
const DISPLAY_NUM = process.env.DISPLAY_NUM ?? ':77';
const FPS = Number(process.env.VIDEO_FPS ?? 30);
const ENV_FILE = process.env.SONARAIM_ENV_FILE ?? '/home/alfonsodg/sonaraim/.env';
const OUT_DIR = process.env.VIDEO_OUT_DIR ?? '/home/alfonsodg/sonaraim-e2e/debug/video-out';
const BASENAME = process.env.VIDEO_BASENAME ?? 'sonaraim-kiroween-demo';
const DIAGRAM_MS = Number(process.env.DIAGRAM_MS ?? 15000);
const ONLY_DIAGRAM = process.env.ONLY_DIAGRAM === '1';

const ALICE = { did: 'did:sonaraim:alice-live', label: 'CLIENT 1 · ALICE', accent: '#22d3ee' };
const BOB = { did: 'did:sonaraim:bob-live', label: 'CLIENT 2 · BOB', accent: '#f59e0b' };
const APP_HOST_LABEL = new URL(HOSTS.app).host;

const ALICE_MSG_1 = 'Hey Bob! Live E2EE P2P message from Alice over the Sonaraim relay.';
const BOB_MSG_1 = 'Loud and clear Alice! Replying P2P with Sealed Sender privacy.';
const ALICE_MSG_2 = 'Second message: dinner at 8?';
const BOB_MSG_2 = 'Yes — 8pm works. See you there!';
const CARD_TITLE = 'Kiroween Lab Results & Appointment';
const CARD_ACTION = 'Confirm Appointment';

const marks = [];
let recorderStartedAt = 0;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function mark(name) {
  const t = recorderStartedAt ? (Date.now() - recorderStartedAt) / 1000 : 0;
  marks.push({ name, t: Number(t.toFixed(2)) });
  console.log(`[mark] ${name} @ ${t.toFixed(2)}s`);
}

function loadEnv(envPath) {
  const env = {};
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    env[key] = value;
  }
  return env;
}

async function fetchJson(url, headers = {}) {
  try {
    const res = await fetch(url, { headers, signal: AbortSignal.timeout(5000) });
    if (!res.ok) return { status: res.status };
    return await res.json();
  } catch {
    return {};
  }
}

function readTlsExpiry(host) {
  if (!/^[a-z0-9.-]+$/i.test(host)) return 'unknown';
  try {
    const out = execFileSync(
      'bash',
      [
        '-c',
        `openssl s_client -connect ${host}:443 -servername ${host} </dev/null 2>/dev/null | openssl x509 -noout -enddate`,
      ],
      { encoding: 'utf8' }
    );
    const match = out.match(/notAfter=(.+)/);
    return match ? new Date(match[1]).toISOString().slice(0, 10) : 'unknown';
  } catch {
    return 'unknown';
  }
}

async function drainMailbox(did, token) {
  try {
    await fetch(`${HOSTS.node}/v1/relay/mailboxes/${encodeURIComponent(did)}/ack`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ envelope_ids: [] }),
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    /* best effort */
  }
}

async function dispatchB2bCard(env, recipientDid) {
  const card = {
    schema: 'sonaraim.card.v1',
    card_id: 'card_kiroween_demo_v1',
    version: '1.0.0',
    tenant_did: 'did:web:clinic.example.com',
    title: CARD_TITLE,
    components: [{ id: 'hdr_1', type: 'header', text: CARD_TITLE }],
    actions: [
      { id: 'act_1', type: 'submit_intent', label: CARD_ACTION, intentType: 'studio.card.submit' },
    ],
  };
  try {
    const res = await fetch(`${HOSTS.b2b}/v1/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.B2B_BOOTSTRAP_API_KEY ?? ''}`,
      },
      body: JSON.stringify({
        recipientDid,
        recipient_did: recipientDid,
        to: recipientDid,
        onboarded: true,
        card,
        cardTitle: CARD_TITLE,
        actionLabel: CARD_ACTION,
      }),
      signal: AbortSignal.timeout(8000),
    });
    const data = await res.json().catch(() => null);
    return { status: res.status, data };
  } catch (err) {
    return { status: 0, data: { error: String(err?.message ?? err) } };
  }
}

function serveDiagram(html) {
  return new Promise((resolve) => {
    const server = http.createServer((_req, res) => {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      resolve({ server, url: `http://127.0.0.1:${port}/diagram` });
    });
  });
}

function startXvfb() {
  return spawn(
    'Xvfb',
    [DISPLAY_NUM, '-screen', '0', `${SCREEN_W}x${SCREEN_H}x24`, '-nolisten', 'tcp'],
    { stdio: 'ignore' }
  );
}

function startRecorder(outFile) {
  return spawn(
    'ffmpeg',
    [
      '-y',
      '-f', 'x11grab',
      '-framerate', String(FPS),
      '-video_size', `${SCREEN_W}x${SCREEN_H}`,
      '-draw_mouse', '0',
      '-i', DISPLAY_NUM,
      '-c:v', 'libx264',
      '-preset', 'veryfast',
      '-crf', '18',
      '-pix_fmt', 'yuv420p',
      outFile,
    ],
    { stdio: ['pipe', 'ignore', 'ignore'] }
  );
}

async function stopRecorder(child) {
  child.stdin.write('q');
  await new Promise((resolve) => child.once('exit', resolve));
}

function extractFrame(videoFile, seconds, outFile) {
  execFileSync('ffmpeg', ['-y', '-ss', String(seconds), '-i', videoFile, '-frames:v', '1', outFile], {
    stdio: 'ignore',
  });
}

async function launchWindow({ x, width, height, hideChrome = false }) {
  // Chromium draws ~88px of window chrome; shifting the window up by that amount puts the
  // page viewport exactly on the visible screen area (used for the chrome-free diagram).
  const chromeHeight = hideChrome ? 88 : 0;
  const browser = await chromium.launch({
    headless: false,
    args: [
      `--window-position=${x},${-chromeHeight}`,
      `--window-size=${width},${height + chromeHeight}`,
      '--no-first-run',
      '--no-default-browser-check',
    ],
    env: { ...process.env, DISPLAY: DISPLAY_NUM },
  });
  const context = await browser.newContext({ viewport: null });
  await installClickRipple(context);
  const page = await context.newPage();
  return { browser, context, page };
}

async function rechrome(page, client) {
  await injectClientChrome(page, {
    label: client.label,
    did: client.did,
    accent: client.accent,
    url: APP_HOST_LABEL,
  });
}

async function sendMessage(page, client, recipientDid, text) {
  const recipientInput = page.locator('input[name="recipientDid"]');
  const textInput = page.locator('input[name="text"]');
  await recipientInput.click();
  await recipientInput.fill('');
  await recipientInput.pressSequentially(recipientDid, { delay: 32 });
  await sleep(600);
  await textInput.click();
  await textInput.fill('');
  await textInput.pressSequentially(text, { delay: 26 });
  await sleep(1100);
  await page.locator('#send-message-button').click();
  await page.waitForSelector('.wa-status:has-text("dispatched")', { timeout: 20000 });
  await page.mouse.move(240, 620);
  await rechrome(page, client);
  await highlightBanner(page, 'dispatched', '#00a884');
}

async function refreshMailbox(page, client, selector = '#refresh-mailbox') {
  const navigated = page.waitForEvent('framenavigated', { timeout: 20000 });
  await page.locator(selector).click();
  await navigated;
  await page.waitForLoadState('domcontentloaded');
  await page.mouse.move(240, 620);
  await rechrome(page, client);
}

async function openTab(page, client, tabName) {
  const navigated = page.waitForEvent('framenavigated', { timeout: 20000 });
  await page.locator(`a.wa-tab:has-text("${tabName}")`).click();
  await navigated;
  await page.waitForLoadState('domcontentloaded');
  await page.mouse.move(240, 620);
  await rechrome(page, client);
}

async function openDiagramWindow(live) {
  const { server, url } = await serveDiagram(buildDiagramHtml(live));
  const window = await launchWindow({
    x: 0,
    width: SCREEN_W,
    height: SCREEN_H,
    hideChrome: true,
  });
  await window.page.goto(`${url}#manual`, { waitUntil: 'load' });
  await sleep(1200);
  return { server, window };
}

async function sceneClients(alice, bob, env) {
  try {
    await Promise.all([
      alice.page.goto(`${HOSTS.app}/login`, { waitUntil: 'domcontentloaded' }),
      bob.page.goto(`${HOSTS.app}/login`, { waitUntil: 'domcontentloaded' }),
    ]);
    await rechrome(alice.page, ALICE);
    await rechrome(bob.page, BOB);
    await highlightSelector(alice.page, 'section[aria-labelledby="passkey-login"]', ALICE.accent);
    await highlightSelector(bob.page, 'section[aria-labelledby="passkey-login"]', BOB.accent);
    await sleep(2600);
    mark('passkey-login');

    await alice.page.locator('#passkey-user-did').click();
    await alice.page.locator('#passkey-user-did').pressSequentially(ALICE.did, { delay: 38 });
    await bob.page.locator('#passkey-user-did').click();
    await bob.page.locator('#passkey-user-did').pressSequentially(BOB.did, { delay: 38 });
    await sleep(2000);

    await alice.page.locator('#passkey-login-button').click();
    await alice.page.waitForURL('**/inbox**', { timeout: 25000 });
    await rechrome(alice.page, ALICE);
    await sleep(900);
    await bob.page.locator('#passkey-login-button').click();
    await bob.page.waitForURL('**/inbox**', { timeout: 25000 });
    await rechrome(bob.page, BOB);

    await highlightSelector(alice.page, '#active-user-did', ALICE.accent);
    await highlightSelector(bob.page, '#active-user-did', BOB.accent);
    await sleep(3800);
    mark('both-authenticated');

    await sendMessage(alice.page, ALICE, BOB.did, ALICE_MSG_1);
    mark('alice-sent-1');
    await sleep(3400);

    await refreshMailbox(bob.page, BOB);
    await highlightMessage(bob.page, ALICE_MSG_1, {
      color: '#22d3ee',
      badge: 'RECEIVED LIVE FROM ALICE',
    });
    mark('bob-received-1');
    await sleep(5000);

    await sendMessage(bob.page, BOB, ALICE.did, BOB_MSG_1);
    mark('bob-replied-1');
    await sleep(3400);

    await refreshMailbox(alice.page, ALICE);
    await highlightMessage(alice.page, BOB_MSG_1, {
      color: '#f59e0b',
      badge: 'RECEIVED LIVE FROM BOB',
    });
    mark('alice-received-1');
    await sleep(5000);

    await sendMessage(alice.page, ALICE, BOB.did, ALICE_MSG_2);
    mark('alice-sent-2');
    await sleep(2800);

    await refreshMailbox(bob.page, BOB);
    await highlightMessage(bob.page, ALICE_MSG_2, {
      color: '#22d3ee',
      badge: 'RECEIVED LIVE FROM ALICE',
    });
    mark('bob-received-2');
    await sleep(4200);

    await sendMessage(bob.page, BOB, ALICE.did, BOB_MSG_2);
    mark('bob-replied-2');
    await sleep(2800);

    await refreshMailbox(alice.page, ALICE);
    await highlightMessage(alice.page, BOB_MSG_2, {
      color: '#f59e0b',
      badge: 'RECEIVED LIVE FROM BOB',
    });
    mark('alice-received-2');
    await sleep(4400);

    const dispatch = await dispatchB2bCard(env, ALICE.did);
    console.log(
      `[b2b] dispatch status=${dispatch.status} route=${dispatch.data?.route} relayed=${dispatch.data?.relayed}`
    );
    await sleep(1500);
    await openTab(alice.page, ALICE, 'Empresas');
    await refreshMailbox(alice.page, ALICE, '#refresh-services');
    const cardVisible = await highlightCard(alice.page, CARD_TITLE, {
      color: '#7f66ff',
      badge: 'SIGNED ZERO-HTML CARD · did:web:clinic.example.com',
    });
    console.log(`[b2b] card visible in Alice Verified Services: ${cardVisible}`);
    mark('b2b-card');
    await sleep(6000);

    await alice.page.locator('button.revoke').first().click();
    await alice.page.waitForSelector('.wa-status:has-text("Consent revoked for")', { timeout: 20000 });
    await rechrome(alice.page, ALICE);
    await highlightBanner(alice.page, 'Consent revoked for', '#f6a821');
    mark('revoked');
    await sleep(5500);

    await openTab(alice.page, ALICE, 'Chats');
    await highlightMessage(alice.page, BOB_MSG_2, {
      color: '#f59e0b',
      badge: 'CHATS UNTOUCHED AFTER REVOCATION',
    });
    mark('chats-intact');
    await sleep(5000);
  } finally {
    await alice.browser.close();
    await bob.browser.close();
  }
}

async function collectLiveFacts(env) {
  const [node, b2b, app] = await Promise.all([
    fetchJson(`${HOSTS.node}/health`),
    fetchJson(`${HOSTS.b2b}/health`),
    fetchJson(`${HOSTS.app}/health`),
  ]);
  return {
    node,
    b2b,
    app,
    env: {
      NODE_IMAGE: env.NODE_IMAGE,
      B2B_IMAGE: env.B2B_IMAGE,
      ADMIN_IMAGE: env.ADMIN_IMAGE,
      APP_WEB_IMAGE: env.APP_WEB_IMAGE,
      NODE_HTTP_PORT: env.NODE_HTTP_PORT,
      NODE_P2P_PORT: env.NODE_P2P_PORT,
      B2B_HTTP_PORT: env.B2B_HTTP_PORT,
      B2B_GRPC_PORT: env.B2B_GRPC_PORT,
      ADMIN_HTTP_PORT: env.ADMIN_HTTP_PORT,
      APP_WEB_PORT: env.APP_WEB_PORT,
      NODE_ENVELOPE_TTL_SECONDS: env.NODE_ENVELOPE_TTL_SECONDS,
      NODE_SIGNING_KEY_PATH: env.NODE_SIGNING_KEY_PATH,
      B2B_PROMO_RATE_LIMIT_RPS: env.B2B_PROMO_RATE_LIMIT_RPS,
      B2B_INSTANT_CLIP_BASE_URL: env.B2B_INSTANT_CLIP_BASE_URL,
      B2B_BOOTSTRAP_TENANT_DID: env.B2B_BOOTSTRAP_TENANT_DID,
      SONARAIM_REQUIRE_AUTH: env.SONARAIM_REQUIRE_AUTH,
      NODE_DATA_VOLUME_PATH: env.NODE_DATA_VOLUME_PATH,
      B2B_DATA_VOLUME_PATH: env.B2B_DATA_VOLUME_PATH,
    },
    secretsSet: Object.fromEntries(
      [
        'NODE_API_AUTH_TOKEN',
        'B2B_NODE_API_TOKEN',
        'B2B_KMS_MASTER_KEY',
        'APP_SESSION_SECRET',
        'ADMIN_OPERATOR_TOKEN',
        'B2B_BOOTSTRAP_API_KEY',
      ].map((key) => [key, Boolean(env[key] && env[key].trim())])
    ),
    tlsExpires: readTlsExpiry(APP_HOST_LABEL),
    generatedAt: `${new Date().toISOString().replace('T', ' ').slice(0, 16)} UTC`,
  };
}

function finalizeVideo(rawFile) {
  const finalMp4 = path.join(OUT_DIR, `${BASENAME}.mp4`);
  const finalWebm = path.join(OUT_DIR, `${BASENAME}.webm`);
  execFileSync('ffmpeg', ['-y', '-i', rawFile, '-c', 'copy', '-movflags', '+faststart', finalMp4], {
    stdio: 'ignore',
  });
  execFileSync(
    'ffmpeg',
    [
      '-y', '-i', rawFile,
      '-c:v', 'libvpx-vp9',
      '-b:v', '0',
      '-crf', '34',
      '-row-mt', '1',
      '-pix_fmt', 'yuv420p',
      finalWebm,
    ],
    { stdio: 'ignore' }
  );
  return { finalMp4, finalWebm };
}

function extractVerificationFrames(finalMp4) {
  const wanted = [
    ['diagram-start', 11],
    ['diagram-end', -1],
    ['both-authenticated', 1.2],
    ['alice-sent-1', 1.5],
    ['bob-received-1', 1.5],
    ['bob-replied-1', 1.5],
    ['alice-received-2', 1.5],
    ['b2b-card', 2],
    ['revoked', 1.5],
    ['chats-intact', 1.5],
  ];
  for (const [index, [name, offset]] of wanted.entries()) {
    const found = marks.find((m) => m.name === name);
    if (!found) continue;
    const seconds = Math.max(0, found.t + offset);
    extractFrame(finalMp4, seconds, path.join(OUT_DIR, `frame-${index + 1}-${name}.png`));
  }
}

async function main() {
  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const env = loadEnv(ENV_FILE);
  console.log('Collecting live deployment facts...');
  const live = await collectLiveFacts(env);

  if (!ONLY_DIAGRAM) {
    console.log('Draining demo mailboxes...');
    await drainMailbox(ALICE.did, env.NODE_API_AUTH_TOKEN);
    await drainMailbox(BOB.did, env.NODE_API_AUTH_TOKEN);
  }

  console.log(`Starting Xvfb on ${DISPLAY_NUM} (${SCREEN_W}x${SCREEN_H})...`);
  const xvfb = startXvfb();
  await sleep(2500);

  const rawFile = path.join(OUT_DIR, `${BASENAME}.raw.mp4`);
  let recorder = null;
  let diagram = null;

  try {
    diagram = await openDiagramWindow(live);
    recorder = startRecorder(rawFile);
    recorderStartedAt = Date.now();
    mark('diagram-start');
    await diagram.window.page.evaluate(() => window.__sonaraimStartDiagram());
    await sleep(DIAGRAM_MS);
    mark('diagram-end');

    if (ONLY_DIAGRAM) {
      await sleep(1500);
    } else {
      const [aliceWin, bobWin] = await Promise.all([
        launchWindow({ x: 0, width: HALF_W, height: SCREEN_H }),
        launchWindow({ x: HALF_W, width: HALF_W, height: SCREEN_H }),
      ]);
      await diagram.window.browser.close();
      diagram.server.close();
      diagram = null;
      mark('clients-visible');
      await sceneClients(aliceWin, bobWin, env);
    }
  } finally {
    if (diagram) {
      await diagram.window.browser.close().catch(() => {});
      diagram.server.close();
    }
    if (recorder) {
      await stopRecorder(recorder);
      console.log('Recorder stopped.');
    }
    xvfb.kill('SIGTERM');
  }

  const { finalMp4 } = finalizeVideo(rawFile);
  extractVerificationFrames(finalMp4);

  const probe = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration,size:stream=width,height,codec_name', '-of', 'json', finalMp4],
    { encoding: 'utf8' }
  );
  console.log('--- summary ---');
  console.log(JSON.stringify({ marks, probe: JSON.parse(probe), outDir: OUT_DIR }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
