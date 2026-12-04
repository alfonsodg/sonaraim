#!/usr/bin/env node
/**
 * @fileoverview Records the Kiroween 2026 demo video as ONE continuous screen take:
 *
 *  1. **Stack architecture + federation** — animated hub diagram with packets flowing into the
 *     relay and between the two federated nodes (live counters).
 *  2. **Communication sequence** — the numbered path of a message, with the active step cycling.
 *  3. **Two live clients side by side** — Client 1 (Alice) on node 1 and Client 2 (Bob) on the
 *     federated node 2, one fast round of real P2P messages, then the business card in the
 *     `Empresas` tab and a 1-tap revocation.
 *  4. **Federation proof** — Bob's mailbox read from both nodes.
 *
 * The take is captured from a virtual X display (`Xvfb` + `ffmpeg x11grab`), so both client
 * windows are real, independent Chromium instances showing the real product UI (no injected
 * banners or badges).
 *
 * Run on the Sandbox host only:
 *   node tests/e2e/record-kiroween-video.mjs
 */

import { chromium } from '@playwright/test';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { HOSTS } from './hosts.mjs';
import { buildDiagramHtml } from './demoDiagram.mjs';
import { installClickRipple } from './demoClientChrome.mjs';

const SCREEN_W = Number(process.env.SCREEN_W ?? 1600);
const SCREEN_H = Number(process.env.SCREEN_H ?? 900);
const HALF_W = Math.floor(SCREEN_W / 2);
const DISPLAY_NUM = process.env.DISPLAY_NUM ?? ':77';
const FPS = Number(process.env.VIDEO_FPS ?? 30);
const ENV_FILE = process.env.SONARAIM_ENV_FILE ?? '/home/alfonsodg/sonaraim/.env';
const OUT_DIR = process.env.VIDEO_OUT_DIR ?? '/home/alfonsodg/sonaraim-e2e/debug/video-out';
const BASENAME = process.env.VIDEO_BASENAME ?? 'sonaraim-kiroween-demo';
const APP2_URL = (process.env.E2E_APP2_URL ?? 'https://sonaraim.apulab.info:8443').replace(/\/+$/, '');
const NODE1_RPC = process.env.NODE1_RPC ?? 'http://127.0.0.1:8031';
const NODE2_RPC = process.env.NODE2_RPC ?? 'http://127.0.0.1:8032';
const ARCH_MS = Number(process.env.ARCH_MS ?? 10000);
const SEQ_MS = Number(process.env.SEQ_MS ?? 10000);
const FED_MS = Number(process.env.FED_MS ?? 8000);
const TYPE_DELAY = Number(process.env.TYPE_DELAY ?? 12);

const ALICE_DID = 'did:sonaraim:alice-live';
const BOB_DID = 'did:sonaraim:bob-live';
const ALICE_MSG = 'Hey Bob! Encrypted P2P from Alice.';
const BOB_MSG = 'Loud and clear, Alice!';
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
      ['-c', `openssl s_client -connect ${host}:443 -servername ${host} </dev/null 2>/dev/null | openssl x509 -noout -enddate`],
      { encoding: 'utf8' }
    );
    const match = out.match(/notAfter=(.+)/);
    return match ? new Date(match[1]).toISOString().slice(0, 10) : 'unknown';
  } catch {
    return 'unknown';
  }
}

async function drainMailbox(rpcUrl, did, token) {
  try {
    await fetch(`${rpcUrl}/v1/relay/mailboxes/${encodeURIComponent(did)}/ack`, {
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

async function mailboxSnapshot(rpcUrl, did, token) {
  const payload = await fetchJson(`${rpcUrl}/v1/relay/mailboxes/${encodeURIComponent(did)}`, {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  });
  const items = Array.isArray(payload?.items)
    ? payload.items
    : Array.isArray(payload?.envelopes)
      ? payload.envelopes
      : [];
  const last = items[items.length - 1];
  return { count: items.length, lastEnvelopeId: String(last?.envelope_id ?? '—') };
}

/**
 * Registers the two relay nodes as peers of each other. The peer mesh is in-memory, so this
 * must run before every take (and after any node restart).
 *
 * @param {Record<string, string>} env - Sandbox env file values.
 * @returns {Promise<void>} Resolves once both registrations are attempted.
 */
async function registerFederationPeers(env) {
  const token = env.NODE_API_AUTH_TOKEN;
  const registrations = [
    {
      target: NODE1_RPC,
      body: {
        peer_id: env.NODE2_ID ?? 'sonaraim-sandbox-node-02',
        rpc_url: `http://sonaraim-node-2:${env.NODE2_HTTP_PORT ?? '8032'}`,
        multiaddr: env.NODE2_P2P_LISTEN_ADDR ?? '/ip4/0.0.0.0/udp/9032/quic-v1',
        auth_token: token,
      },
    },
    {
      target: NODE2_RPC,
      body: {
        peer_id: env.NODE_ID ?? 'sonaraim-sandbox-node-01',
        rpc_url: `http://sonaraim-node:${env.NODE_HTTP_PORT ?? '8031'}`,
        multiaddr: env.NODE_P2P_LISTEN_ADDR ?? '/ip4/0.0.0.0/udp/9031/quic-v1',
        auth_token: token,
      },
    },
  ];
  for (const { target, body } of registrations) {
    try {
      const res = await fetch(`${target}/v1/p2p/peers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(5000),
      });
      console.log(`[federation] peer registered on ${target} -> ${res.status}`);
    } catch (err) {
      console.log(`[federation] peer registration failed on ${target}: ${String(err?.message ?? err)}`);
    }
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
    actions: [{ id: 'act_1', type: 'submit_intent', label: CARD_ACTION, intentType: 'studio.card.submit' }],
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
  return spawn('Xvfb', [DISPLAY_NUM, '-screen', '0', `${SCREEN_W}x${SCREEN_H}x24`, '-nolisten', 'tcp'], {
    stdio: 'ignore',
  });
}

function startRecorder(outFile) {
  return spawn(
    'ffmpeg',
    [
      '-y', '-f', 'x11grab',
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

async function openDiagramWindow(live, scene) {
  const { server, url } = await serveDiagram(buildDiagramHtml(live, scene));
  const window = await launchWindow({ x: 0, width: SCREEN_W, height: SCREEN_H, hideChrome: true });
  await window.page.goto(`${url}#manual`, { waitUntil: 'load' });
  await sleep(700);
  return { server, window, scene };
}

async function closeDiagram(diagram) {
  if (!diagram) return;
  await diagram.window.browser.close().catch(() => {});
  diagram.server.close();
}

async function sendMessage(page, recipientDid, text) {
  const recipientInput = page.locator('input[name="recipientDid"]');
  const textInput = page.locator('input[name="text"]');
  await recipientInput.click();
  await recipientInput.fill('');
  await recipientInput.pressSequentially(recipientDid, { delay: TYPE_DELAY });
  await textInput.click();
  await textInput.fill('');
  await textInput.pressSequentially(text, { delay: TYPE_DELAY });
  await sleep(250);
  await page.locator('#send-message-button').click();
  await page.waitForSelector('.wa-status:has-text("dispatched")', { timeout: 20000 });
  await page.mouse.move(240, 640);
}

async function refreshMailbox(page, selector = '#refresh-mailbox') {
  const navigated = page.waitForEvent('framenavigated', { timeout: 20000 });
  await page.locator(selector).click();
  await navigated;
  await page.waitForLoadState('domcontentloaded');
  await page.mouse.move(240, 640);
}

async function openTab(page, tabName) {
  const navigated = page.waitForEvent('framenavigated', { timeout: 20000 });
  await page.locator(`a.wa-tab:has-text("${tabName}")`).click();
  await navigated;
  await page.waitForLoadState('domcontentloaded');
  await page.mouse.move(240, 640);
}

async function signIn(page, baseUrl, did) {
  await page.goto(`${baseUrl}/login`, { waitUntil: 'domcontentloaded' });
  await page.locator('#passkey-user-did').click();
  await page.locator('#passkey-user-did').pressSequentially(did, { delay: TYPE_DELAY });
  await sleep(200);
  await page.locator('#passkey-login-button').click();
  await page.waitForURL('**/inbox**', { timeout: 25000 });
}

async function sceneClients(alice, bob, env) {
  try {
    await signIn(alice.page, HOSTS.app, ALICE_DID);
    mark('alice-signed-in');
    await signIn(bob.page, APP2_URL, BOB_DID);
    mark('bob-signed-in');
    await sleep(1400);

    await sendMessage(alice.page, BOB_DID, ALICE_MSG);
    mark('alice-sent');
    await sleep(1300);

    await refreshMailbox(bob.page);
    mark('bob-received');
    await sleep(2400);

    await sendMessage(bob.page, ALICE_DID, BOB_MSG);
    mark('bob-replied');
    await sleep(1300);

    await refreshMailbox(alice.page);
    mark('alice-received');
    await sleep(2400);

    const dispatch = await dispatchB2bCard(env, ALICE_DID);
    console.log(`[b2b] dispatch status=${dispatch.status} route=${dispatch.data?.route} relayed=${dispatch.data?.relayed}`);
    await openTab(alice.page, 'Empresas');
    await refreshMailbox(alice.page, '#refresh-services');
    mark('b2b-card');
    await sleep(3000);

    await alice.page.locator('button.revoke').first().click();
    await alice.page.waitForSelector('.wa-status:has-text("Consent revoked for")', { timeout: 20000 });
    mark('revoked');
    await sleep(2400);

    await openTab(alice.page, 'Chats');
    mark('chats-intact');
    await sleep(2400);
  } finally {
    await alice.browser.close();
    await bob.browser.close();
  }
}

async function collectLiveFacts(env) {
  const token = env.NODE_API_AUTH_TOKEN;
  const auth = token ? { Authorization: `Bearer ${token}` } : {};
  const [node, node2, app, app2, peers1, peers2] = await Promise.all([
    fetchJson(`${HOSTS.node}/health`),
    fetchJson(`${NODE2_RPC}/health`),
    fetchJson(`${HOSTS.app}/health`),
    fetchJson(`${APP2_URL}/health`),
    fetchJson(`${NODE1_RPC}/v1/p2p/peers`, auth),
    fetchJson(`${NODE2_RPC}/v1/p2p/peers`, auth),
  ]);
  return {
    node,
    node2,
    b2b: await fetchJson(`${HOSTS.b2b}/health`),
    app,
    app2,
    peers1: Array.isArray(peers1?.peers) ? peers1.peers.length : 0,
    peers2: Array.isArray(peers2?.peers) ? peers2.peers.length : 0,
    env: {
      NODE_HTTP_PORT: env.NODE_HTTP_PORT,
      NODE_P2P_PORT: env.NODE_P2P_PORT,
      B2B_HTTP_PORT: env.B2B_HTTP_PORT,
      ADMIN_HTTP_PORT: env.ADMIN_HTTP_PORT,
      APP_WEB_PORT: env.APP_WEB_PORT,
      APP2_WEB_PORT: env.APP2_WEB_PORT,
    },
    tlsExpires: readTlsExpiry(new URL(HOSTS.app).host),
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
    ['-y', '-i', rawFile, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '34', '-row-mt', '1', '-pix_fmt', 'yuv420p', finalWebm],
    { stdio: 'ignore' }
  );
  return { finalMp4, finalWebm };
}

function extractVerificationFrames(finalMp4) {
  const wanted = [
    ['architecture', 6],
    ['sequence', 6],
    ['bob-signed-in', 1],
    ['alice-sent', 1],
    ['bob-received', 1.2],
    ['alice-received', 1.2],
    ['b2b-card', 1.5],
    ['revoked', 1.2],
    ['chats-intact', 1.2],
    ['federation', 4],
  ];
  for (const [index, [name, offset]] of wanted.entries()) {
    const found = marks.find((m) => m.name === name);
    if (!found) continue;
    extractFrame(finalMp4, Math.max(0, found.t + offset), path.join(OUT_DIR, `frame-${index + 1}-${name}.png`));
  }
}

async function main() {
  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const env = loadEnv(ENV_FILE);
  console.log('Collecting live deployment facts...');
  const live = await collectLiveFacts(env);

  console.log('Registering federation peers...');
  await registerFederationPeers(env);

  console.log('Draining demo mailboxes on both nodes...');
  await drainMailbox(NODE1_RPC, ALICE_DID, env.NODE_API_AUTH_TOKEN);
  await drainMailbox(NODE1_RPC, BOB_DID, env.NODE_API_AUTH_TOKEN);
  await drainMailbox(NODE2_RPC, ALICE_DID, env.NODE_API_AUTH_TOKEN);
  await drainMailbox(NODE2_RPC, BOB_DID, env.NODE_API_AUTH_TOKEN);

  console.log(`Starting Xvfb on ${DISPLAY_NUM} (${SCREEN_W}x${SCREEN_H})...`);
  const xvfb = startXvfb();
  await sleep(2500);

  const rawFile = path.join(OUT_DIR, `${BASENAME}.raw.mp4`);
  let recorder = null;
  let diagram = null;

  try {
    diagram = await openDiagramWindow(live, 'architecture');
    recorder = startRecorder(rawFile);
    recorderStartedAt = Date.now();
    mark('architecture');
    await diagram.window.page.evaluate(() => window.__sonaraimStartDiagram());
    await sleep(ARCH_MS);

    const nextDiagram = await openDiagramWindow(live, 'sequence');
    await closeDiagram(diagram);
    diagram = nextDiagram;
    mark('sequence');
    await diagram.window.page.evaluate(() => window.__sonaraimStartDiagram());
    await sleep(SEQ_MS);

    const [aliceWin, bobWin] = await Promise.all([
      launchWindow({ x: 0, width: HALF_W, height: SCREEN_H }),
      launchWindow({ x: HALF_W, width: HALF_W, height: SCREEN_H }),
    ]);
    await closeDiagram(diagram);
    diagram = null;
    mark('clients-visible');
    await sceneClients(aliceWin, bobWin, env);

    const [node1Snap, node2Snap] = await Promise.all([
      mailboxSnapshot(NODE1_RPC, BOB_DID, env.NODE_API_AUTH_TOKEN),
      mailboxSnapshot(NODE2_RPC, BOB_DID, env.NODE_API_AUTH_TOKEN),
    ]);
    live.federationProof = {
      mailbox: BOB_DID,
      node1Envelopes: node1Snap.count,
      node2Envelopes: node2Snap.count,
      lastEnvelopeId: node2Snap.lastEnvelopeId,
    };
    console.log(`[federation] node-1=${node1Snap.count} node-2=${node2Snap.count} last=${node2Snap.lastEnvelopeId}`);

    diagram = await openDiagramWindow(live, 'federation');
    mark('federation');
    await diagram.window.page.evaluate(() => window.__sonaraimStartDiagram());
    await sleep(FED_MS);
  } finally {
    await closeDiagram(diagram);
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
