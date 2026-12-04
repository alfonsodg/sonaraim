#!/usr/bin/env node
/**
 * @fileoverview Proves the two-client demo works as documented: Alice sends a message and Bob's
 * open window shows it **without** pressing the refresh control (auto-refresh, issue #40).
 *
 * Run on a host with Playwright and network access to the public names:
 *   node tests/e2e/check-auto-refresh.mjs
 */

import { chromium } from '@playwright/test';
import { HOSTS } from './hosts.mjs';

const ALICE_DID = 'did:sonaraim:alice-live';
const BOB_DID = 'did:sonaraim:bob-live';
const TEXT = `auto-refresh probe ${Date.now()}`;
const WAIT_MS = Number(process.env.AUTO_REFRESH_WAIT_MS ?? 20000);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function signIn(page, baseUrl, did) {
  await page.goto(`${baseUrl}/login`, { waitUntil: 'domcontentloaded' });
  await page.locator('#passkey-user-did').click();
  await page.locator('#passkey-user-did').pressSequentially(did, { delay: 8 });
  await page.locator('#passkey-login-button').click();
  await page.waitForURL('**/inbox**', { timeout: 25000 });
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  try {
    const alice = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
    const bob = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();

    await signIn(alice, HOSTS.app, ALICE_DID);
    await signIn(bob, HOSTS.app2, BOB_DID);
    await sleep(800);

    // Alice sends the probe message to Bob.
    const recipient = alice.locator('input[name="recipientDid"]');
    const text = alice.locator('input[name="text"]');
    await recipient.click();
    await recipient.fill('');
    await recipient.pressSequentially(BOB_DID, { delay: 6 });
    await text.click();
    await text.fill('');
    await text.pressSequentially(TEXT, { delay: 6 });
    await alice.locator('#send-message-button').click();
    await alice.waitForSelector('.wa-status:has-text("dispatched")', { timeout: 20000 });
    console.log(`[alice] enviado: ${TEXT}`);

    // Bob does NOT press refresh: the page must update itself.
    const started = Date.now();
    let seen = false;
    while (Date.now() - started < WAIT_MS) {
      const body = await bob.locator('body').innerText();
      if (body.includes(TEXT)) {
        seen = true;
        break;
      }
      await sleep(1000);
    }
    const elapsed = ((Date.now() - started) / 1000).toFixed(1);
    console.log(seen ? `[bob] aparecio solo en ${elapsed}s` : `[bob] NO aparecio en ${WAIT_MS}ms`);
    if (!seen) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
