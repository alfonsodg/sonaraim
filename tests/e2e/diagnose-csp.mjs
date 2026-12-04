#!/usr/bin/env node
/**
 * @fileoverview Diagnoses why the inbox auto-refresh does not run: reports console/CSP errors and
 * prints the sha256 hashes of every inline script of the rendered inbox page, so the Nginx CSP
 * `script-src` can allow them.
 */

import { chromium } from '@playwright/test';
import crypto from 'node:crypto';
import { HOSTS } from './hosts.mjs';

const BOB_DID = 'did:sonaraim:bob-live';

async function main() {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
    const messages = [];
    page.on('console', (msg) => messages.push(`[console:${msg.type()}] ${msg.text()}`));
    page.on('pageerror', (err) => messages.push(`[pageerror] ${String(err)}`));

    await page.goto(`${HOSTS.app2}/login`, { waitUntil: 'domcontentloaded' });
    await page.locator('#passkey-user-did').click();
    await page.locator('#passkey-user-did').pressSequentially(BOB_DID, { delay: 8 });
    await page.locator('#passkey-login-button').click();
    await page.waitForURL('**/inbox**', { timeout: 25000 });
    await page.waitForTimeout(1500);

    const info = await page.evaluate(async () => {
      const res = await fetch(window.location.href, { headers: { Accept: 'text/html' }, cache: 'no-store' });
      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const scripts = Array.from(doc.querySelectorAll('script'))
        .filter((s) => !s.src)
        .map((s) => s.textContent || '');
      const csp = res.headers.get('content-security-policy') || '';
      return { url: window.location.href, csp, scripts };
    });

    console.log('CSP:', info.csp);
    console.log('inline scripts:', info.scripts.length);
    info.scripts.forEach((code, index) => {
      const hash = crypto.createHash('sha256').update(code, 'utf8').digest('base64');
      console.log(`  #${index} sha256-${hash} (${code.length} chars)`);
      console.log(`     ${code.trim().split('\n')[0].slice(0, 70)}`);
    });
    console.log('--- mensajes del navegador ---');
    for (const message of messages.slice(0, 12)) console.log(message);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
