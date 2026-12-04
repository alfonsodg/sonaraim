#!/usr/bin/env node
/**
 * @fileoverview Captures the `sonaraim-admin` README screenshots from the **live deployment**, so the
 * documentation shows the console as it runs today (federated mesh included) instead of an old state:
 *
 *  - `admin-operator.png` — the Operator Console with live mesh telemetry, Merkle sync and KYB checklist.
 *  - `admin-studio.png` — the Card Studio after building and signing a real card, with its preview,
 *    signing manifest and live B2B dispatch status.
 *
 * Nothing is injected into the page: the captures are the product UI only. The operator token is read
 * from the environment and never written to disk.
 *
 * Run on the Sandbox host only (after `deploy/scripts/register-federation-peers.sh`):
 *   node tests/e2e/capture-admin-screenshots.mjs
 */

import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { HOSTS } from './hosts.mjs';

const ENV_FILE = process.env.SONARAIM_ENV_FILE ?? '/home/alfonsodg/sonaraim/.env';
const OUT_DIR = process.env.SHOT_OUT_DIR ?? '/home/alfonsodg/sonaraim-e2e/debug/admin-screenshots';
const CARD_TITLE = 'Kiroween Lab Results & Appointment';
const CARD_ACTION = 'Confirm Appointment';
const RECIPIENT_DID = 'did:sonaraim:alice-live';
const TENANT_DID = 'did:web:clinic.example.com';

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

async function main() {
  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const env = loadEnv(ENV_FILE);
  const operatorToken = (env.ADMIN_OPERATOR_TOKEN ?? '').trim();
  if (!operatorToken) throw new Error('ADMIN_OPERATOR_TOKEN missing in the sandbox env file');

  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext({ viewport: { width: 1600, height: 1000 } });
    const page = await context.newPage();

    await page.goto(`${HOSTS.admin}/login`, { waitUntil: 'domcontentloaded' });
    await page.locator('#operator-token-input').fill(operatorToken);
    await page.locator('form[action="/login"] button[type="submit"]').click();
    await page.waitForLoadState('domcontentloaded');
    await sleep(400);

    await page.goto(`${HOSTS.admin}/operator`, { waitUntil: 'domcontentloaded' });
    await sleep(1200);
    await page.screenshot({ path: path.join(OUT_DIR, 'admin-operator.png') });

    await page.goto(`${HOSTS.admin}/studio`, { waitUntil: 'domcontentloaded' });
    await page.locator('input[name="tenantDid"]').fill(TENANT_DID);
    await page.locator('input[name="cardTitle"]').fill(CARD_TITLE);
    await page.locator('input[name="actionLabel"]').fill(CARD_ACTION);
    await page.locator('input[name="recipientDid"]').fill(RECIPIENT_DID);
    // The tenant API key is deliberately left empty: a screenshot must never publish any part of a credential.
    await page.locator('form[action="/studio/cards"] button[type="submit"]').click();
    await page.waitForLoadState('domcontentloaded');
    await sleep(1500);
    await page.screenshot({ path: path.join(OUT_DIR, 'admin-studio.png') });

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
