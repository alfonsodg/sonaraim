import { test, expect } from '@playwright/test';
import { HOSTS } from './hosts.mjs';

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
      await alicePage.waitForURL('**/inbox**', { timeout: 15000 });
      await expect(alicePage.locator('#active-user-did')).toContainText(aliceDid);

      // 2. Bob signs in with WebCrypto Ed25519 COSE Passkey in a separate browser context
      await bobPage.goto(`${HOSTS.app}/login`);
      await bobPage.fill('#passkey-user-did', bobDid);
      await bobPage.click('#passkey-login-button');
      await bobPage.waitForURL('**/inbox**', { timeout: 15000 });
      await expect(bobPage.locator('#active-user-did')).toContainText(bobDid);

      // 3. Alice sends a P2P message to Bob via the Dual Inbox form
      await alicePage.fill('input[name="recipientDid"]', bobDid);
      await alicePage.fill('input[name="text"]', aliceMsg);
      await alicePage.click('button:has-text("Send Message")');
      await alicePage.waitForURL('**/inbox**', { timeout: 15000 });
      await expect(alicePage.locator('main')).toContainText(bobDid);

      // 4. Bob refreshes his Dual Inbox and receives Alice's message in his Personal Stream
      await bobPage.goto(`${HOSTS.app}/inbox`);
      await expect(bobPage.locator('#personal-message-list')).toContainText(aliceDid);
      await expect(bobPage.locator('#personal-message-list')).toContainText(aliceMsg);

      // 5. Bob replies to Alice via his Dual Inbox form
      await bobPage.fill('input[name="recipientDid"]', aliceDid);
      await bobPage.fill('input[name="text"]', bobReply);
      await bobPage.click('button:has-text("Send Message")');
      await bobPage.waitForURL('**/inbox**', { timeout: 15000 });

      // 6. Alice refreshes her Dual Inbox and receives Bob's reply in her Personal Stream
      await alicePage.goto(`${HOSTS.app}/inbox`);
      await expect(alicePage.locator('#personal-message-list')).toContainText(bobDid);
      await expect(alicePage.locator('#personal-message-list')).toContainText(bobReply);
    } finally {
      await aliceContext.close();
      await bobContext.close();
    }
  });
});
