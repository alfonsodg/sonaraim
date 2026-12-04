import { test, expect } from '@playwright/test';
import { HOSTS } from './hosts.mjs';

/**
 * Waits for the Passkey ceremony to land on `/inbox`, dumping the login status on failure.
 *
 * @param {import('@playwright/test').Page} page - Client page.
 * @param {string} label - Client label used in diagnostics.
 * @returns {Promise<void>} Resolves once the inbox URL is reached.
 */
async function waitForInbox(page, label) {
  try {
    await page.waitForURL('**/inbox**', { timeout: 15000, waitUntil: 'domcontentloaded' });
  } catch (err) {
    const status = await page.locator('#passkey-login-status').textContent().catch(() => '');
    console.log(`[${label}] login did not reach /inbox — url=${page.url()} status="${status}"`);
    await page
      .screenshot({ path: `../../test-results/${label}-login-timeout.png` })
      .catch(() => {});
    throw err;
  }
}

test.describe('two B2C clients communicating P2P over sonaraim-node', () => {
  test('Client 1 (Alice) and Client 2 (Bob) sign in with Passkey and exchange live P2P messages', async ({
    browser,
  }) => {
    const suffix = Date.now();
    const aliceDid = `did:sonaraim:alice-${suffix}`;
    const bobDid = `did:sonaraim:bob-${suffix}`;
    const aliceMsg = `Hello Bob! Live P2P E2EE message #${suffix} from Alice.`;
    const bobReply = `Received Alice! Bob replying over P2P relay #${suffix}.`;

    const aliceContext = await browser.newContext();
    const bobContext = await browser.newContext();
    const alicePage = await aliceContext.newPage();
    const bobPage = await bobContext.newPage();

    try {
      // 1. Alice signs in with WebCrypto Ed25519 COSE Passkey on /login
      await alicePage.goto(`${HOSTS.app}/login`);
      await alicePage.fill('#passkey-user-did', aliceDid);
      await alicePage.click('#passkey-login-button');
      await waitForInbox(alicePage, 'alice');
      await expect(alicePage.locator('#active-user-did')).toContainText(aliceDid);

      // 2. Bob signs in with WebCrypto Ed25519 COSE Passkey in a separate browser context.
      // `bringToFront()` avoids background-tab throttling of the WebCrypto ceremony.
      await bobPage.bringToFront();
      await bobPage.goto(`${HOSTS.app2}/login`);
      await bobPage.fill('#passkey-user-did', bobDid);
      await bobPage.click('#passkey-login-button');
      await waitForInbox(bobPage, 'bob');
      await expect(bobPage.locator('#active-user-did')).toContainText(bobDid);

      // 3. Alice sends a P2P message to Bob via the compose bar
      await alicePage.bringToFront();
      await alicePage.fill('input[name="recipientDid"]', bobDid);
      await alicePage.fill('input[name="text"]', aliceMsg);
      await alicePage.click('#send-message-button');
      await alicePage.waitForSelector('.wa-status:has-text("dispatched")', { timeout: 15000 });

      // 4. Alice keeps her own outgoing bubble in the Bob conversation
      await expect(alicePage.locator('#personal-message-list')).toContainText(bobDid);
      await expect(alicePage.locator('#personal-message-list')).toContainText(aliceMsg);

      // 5. Bob refreshes his inbox and receives Alice's message as an incoming bubble
      await bobPage.bringToFront();
      await bobPage.goto(`${HOSTS.app2}/inbox`);
      await expect(bobPage.locator('#personal-message-list')).toContainText(aliceDid);
      await expect(bobPage.locator('#personal-message-list')).toContainText(aliceMsg);

      // 6. Bob replies to Alice via his compose bar
      await bobPage.fill('input[name="recipientDid"]', aliceDid);
      await bobPage.fill('input[name="text"]', bobReply);
      await bobPage.click('#send-message-button');
      await bobPage.waitForSelector('.wa-status:has-text("dispatched")', { timeout: 15000 });

      // 7. Alice opens the Bob conversation and sees both bubbles
      await alicePage.bringToFront();
      await alicePage.goto(`${HOSTS.app}/inbox?tab=chats&peer=${encodeURIComponent(bobDid)}`);
      await expect(alicePage.locator('#personal-message-list')).toContainText(bobDid);
      await expect(alicePage.locator('#personal-message-list')).toContainText(aliceMsg);
      await expect(alicePage.locator('#personal-message-list')).toContainText(bobReply);
      await expect(alicePage.locator('.wa-bubble.out')).toHaveCount(1);
      await expect(alicePage.locator('.wa-bubble.in')).toHaveCount(1);
    } finally {
      await aliceContext.close();
      await bobContext.close();
    }
  });
});
