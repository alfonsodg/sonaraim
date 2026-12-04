#!/usr/bin/env node
/**
 * @fileoverview Read-only readiness check for the deployed stack: what a tester will actually see.
 *
 * Signs in as Alice (client 1 → node 1) and Bob (client 2 → federated node 2), reports the tab
 * counters, the conversations and the verified-business cards, and reads both relay mailboxes so the
 * federated state is visible. Nothing is written to the deployment.
 *
 * Run on the Sandbox host only:
 *   node tests/e2e/check-deployment-data.mjs
 */

import { chromium } from '@playwright/test';
import { HOSTS } from './hosts.mjs';

const APP2_URL = (process.env.E2E_APP2_URL ?? 'https://sonaraim.apulab.info:8443').replace(/\/+$/, '');
const NODE1_RPC = process.env.NODE1_RPC ?? 'http://127.0.0.1:8031';
const NODE2_RPC = process.env.NODE2_RPC ?? 'http://127.0.0.1:8032';
const TOKEN = process.env.NODE_API_AUTH_TOKEN ?? '';
const ALICE_DID = 'did:sonaraim:alice-live';
const BOB_DID = 'did:sonaraim:bob-live';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function signIn(page, baseUrl, did) {
  await page.goto(`${baseUrl}/login`, { waitUntil: 'domcontentloaded' });
  await page.locator('#passkey-user-did').click();
  await page.locator('#passkey-user-did').pressSequentially(did, { delay: 8 });
  await page.locator('#passkey-login-button').click();
  await page.waitForURL('**/inbox**', { timeout: 25000 });
}

async function describeInbox(page, label) {
  const tabs = await page.locator('.wa-tab').allTextContents();
  const conversations = await page.locator('.wa-list:not([hidden]) .wa-item-name').allTextContents();
  const previews = await page.locator('.wa-list:not([hidden]) .wa-item-preview').allTextContents();
  const cards = await page.locator('.wa-card h3').allTextContents();
  const bubbles = await page.locator('.wa-bubble').count();
  console.log(
    JSON.stringify({
      client: label,
      tabs: tabs.map((t) => t.replace(/\s+/g, ' ').trim()),
      conversations,
      previews,
      cards,
      visibleBubbles: bubbles,
    })
  );
}

async function mailbox(rpcUrl, did) {
  const res = await fetch(`${rpcUrl}/v1/relay/mailboxes/${encodeURIComponent(did)}`, {
    headers: TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {},
    signal: AbortSignal.timeout(5000),
  });
  const payload = await res.json().catch(() => ({}));
  const items = Array.isArray(payload?.items)
    ? payload.items
    : Array.isArray(payload?.envelopes)
      ? payload.envelopes
      : [];
  let cards = 0;
  for (const item of items) {
    const hex = String(item?.payload_hex ?? '');
    const text = Buffer.from(hex, 'hex').toString('utf8');
    if (text.includes('sonaraim.card.v1') || text.includes('cardTitle')) cards += 1;
  }
  const last = items[items.length - 1];
  return { envelopes: items.length, cardEnvelopes: cards, lastEnvelopeId: String(last?.envelope_id ?? '—') };
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const alice = await ctx.newPage();
    await signIn(alice, HOSTS.app, ALICE_DID);
    await sleep(500);
    await describeInbox(alice, 'alice@node-1');

    const ctx2 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const bob = await ctx2.newPage();
    await signIn(bob, APP2_URL, BOB_DID);
    await sleep(500);
    await describeInbox(bob, 'bob@node-2');

    for (const [rpc, node] of [
      [NODE1_RPC, 'node-1'],
      [NODE2_RPC, 'node-2'],
    ]) {
      for (const did of [ALICE_DID, BOB_DID]) {
        const snap = await mailbox(rpc, did);
        console.log(JSON.stringify({ node, mailbox: did, ...snap }));
      }
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
