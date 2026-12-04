#!/usr/bin/env node
/**
 * @fileoverview Captures the `sonaraim-app` README screenshots from the **live deployment**, so the
 * documentation never shows a retired interface or invented inbox content:
 *
 *  - `app-inbox-desktop.png` — the current WhatsApp-style client at desktop width, with a real
 *    federated conversation (Alice on node 1, Bob replying from the federated node 2).
 *  - `app-empresas.png` — the `Empresas` tab with a real signed business card and its violet
 *    verified-business identity.
 *  - `app-inbox-mobile.png` — the same responsive web client at phone width.
 *  - `app-instant-clip.png` — the public Instant Clip card.
 *
 * Nothing is injected into the page: the captures are the product UI only.
 *
 * Run on the Sandbox host only:
 *   node tests/e2e/capture-app-screenshots.mjs
 */

import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { HOSTS } from './hosts.mjs';

const ENV_FILE = process.env.SONARAIM_ENV_FILE ?? '/home/alfonsodg/sonaraim/.env';
const OUT_DIR = process.env.SHOT_OUT_DIR ?? '/home/alfonsodg/sonaraim-e2e/debug/app-screenshots';
const APP2_URL = (process.env.E2E_APP2_URL ?? 'https://sonaraim.apulab.info:8443').replace(/\/+$/, '');
const CLIP_PATH = process.env.CLIP_PATH ?? '/c/kiroween-live-demo';

const ALICE_DID = 'did:sonaraim:alice-live';
const BOB_DID = 'did:sonaraim:bob-live';
const ALICE_MSG = 'Hey Bob — this conversation is federated across two relay nodes.';
const BOB_MSG = 'Received on node 2. Federation works.';
const CARD_TITLE = 'Kiroween Lab Results & Appointment';
const CARD_ACTION = 'Confirm Appointment';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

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

async function signIn(page, baseUrl, did) {
  await page.goto(`${baseUrl}/login`, { waitUntil: 'domcontentloaded' });
  await page.locator('#passkey-user-did').click();
  await page.locator('#passkey-user-did').pressSequentially(did, { delay: 10 });
  await sleep(150);
  await page.locator('#passkey-login-button').click();
  await page.waitForURL('**/inbox**', { timeout: 25000 });
}

async function sendMessage(page, recipientDid, text) {
  const recipientInput = page.locator('input[name="recipientDid"]');
  const textInput = page.locator('input[name="text"]');
  await recipientInput.click();
  await recipientInput.fill('');
  await recipientInput.pressSequentially(recipientDid, { delay: 10 });
  await textInput.click();
  await textInput.fill('');
  await textInput.pressSequentially(text, { delay: 10 });
  await sleep(200);
  await page.locator('#send-message-button').click();
  await page.waitForSelector('.wa-status:has-text("dispatched")', { timeout: 20000 });
}

async function followLink(page, selector) {
  const navigated = page.waitForEvent('framenavigated', { timeout: 20000 });
  await page.locator(selector).first().click();
  await navigated;
  await page.waitForLoadState('domcontentloaded');
}

async function dispatchB2bCard(env, recipientDid) {
  const card = {
    schema: 'sonaraim.card.v1',
    card_id: 'card_readme_capture_v1',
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
    return res.status;
  } catch (err) {
    console.log(`[b2b] dispatch failed: ${String(err?.message ?? err)}`);
    return 0;
  }
}

async function main() {
  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const env = loadEnv(ENV_FILE);

  const browser = await chromium.launch({ headless: true });
  try {
    const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const alice = await desktop.newPage();
    await signIn(alice, HOSTS.app, ALICE_DID);
    await sendMessage(alice, BOB_DID, ALICE_MSG);

    const mobileCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const bob = await mobileCtx.newPage();
    await signIn(bob, APP2_URL, BOB_DID);
    await followLink(bob, '#refresh-mailbox');
    await sendMessage(bob, ALICE_DID, BOB_MSG);

    await followLink(alice, '#refresh-mailbox');
    await sleep(600);
    await alice.screenshot({ path: path.join(OUT_DIR, 'app-inbox-desktop.png') });

    const cardStatus = await dispatchB2bCard(env, ALICE_DID);
    console.log(`[b2b] dispatch status=${cardStatus}`);
    await followLink(alice, 'a.wa-tab:has-text("Empresas")');
    await followLink(alice, '#refresh-services');
    await sleep(600);
    await alice.screenshot({ path: path.join(OUT_DIR, 'app-empresas.png') });

    await followLink(bob, '#refresh-mailbox');
    const bobConversation = bob.locator('.wa-item').first();
    if ((await bobConversation.count()) > 0) {
      await followLink(bob, '.wa-item');
    }
    await sleep(600);
    await bob.screenshot({ path: path.join(OUT_DIR, 'app-inbox-mobile.png') });

    const clip = await desktop.newPage();
    await clip.goto(`${HOSTS.app}${CLIP_PATH}`, { waitUntil: 'domcontentloaded' });
    await sleep(500);
    await clip.screenshot({ path: path.join(OUT_DIR, 'app-instant-clip.png') });

    console.log('--- summary ---');
    console.log(JSON.stringify({ outDir: OUT_DIR, files: fs.readdirSync(OUT_DIR).sort() }, null, 2));
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
