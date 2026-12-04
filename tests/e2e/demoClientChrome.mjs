/**
 * @fileoverview Browser-side helpers used by the Kiroween demo recorder to make a single
 * continuous screen take readable: per-client identity banners, click ripples (the X11 cursor
 * does not move because Playwright drives input over CDP), and highlighted live messages,
 * service cards, and dispatch/revocation banners.
 */

/**
 * Installs a click ripple listener in every frame of a browser context.
 *
 * @param {import('@playwright/test').BrowserContext} context - Target browser context.
 * @returns {Promise<void>} Resolves once the init script is registered.
 */
export async function installClickRipple(context) {
  await context.addInitScript(() => {
    if (window.__sonaraimRippleInstalled) return;
    window.__sonaraimRippleInstalled = true;
    document.addEventListener(
      'click',
      (event) => {
        const ring = document.createElement('div');
        ring.style.cssText = [
          'position:fixed',
          `left:${event.clientX - 26}px`,
          `top:${event.clientY - 26}px`,
          'width:52px',
          'height:52px',
          'border-radius:50%',
          'border:3px solid #facc15',
          'background:rgba(250,204,21,0.18)',
          'z-index:2147483646',
          'pointer-events:none',
          'transition:transform .55s ease-out, opacity .55s ease-out',
          'transform:scale(0.35)',
          'opacity:1',
        ].join(';');
        document.body.appendChild(ring);
        requestAnimationFrame(() => {
          ring.style.transform = 'scale(1.5)';
          ring.style.opacity = '0';
        });
        setTimeout(() => ring.remove(), 700);
      },
      true
    );
  });
}

/**
 * Injects the per-client identity banner and enlarges the base font for video legibility.
 *
 * @param {import('@playwright/test').Page} page - Target page.
 * @param {{ label: string, did: string, accent: string, url: string }} options - Banner content.
 * @returns {Promise<void>} Resolves once the banner is in the DOM.
 */
export async function injectClientChrome(page, { label, did, accent, url }) {
  await page.evaluate(({ label, did, accent, url }) => {
    document.documentElement.style.fontSize = '17px';
    const existing = document.getElementById('sonaraim-demo-banner');
    if (existing) existing.remove();

    const banner = document.createElement('div');
    banner.id = 'sonaraim-demo-banner';
    banner.style.cssText = [
      'position:fixed',
      'top:0',
      'left:0',
      'right:0',
      'height:46px',
      'z-index:2147483645',
      'background:linear-gradient(90deg,#06101f 0%,#0b1729 55%,#06101f 100%)',
      `border-bottom:3px solid ${accent}`,
      'box-shadow:0 6px 20px rgba(0,0,0,.65)',
      'display:flex',
      'align-items:center',
      'justify-content:space-between',
      'gap:12px',
      'padding:0 14px',
      'font-family:system-ui,-apple-system,sans-serif',
      'color:#f8fafc',
      'box-sizing:border-box',
    ].join(';');

    banner.innerHTML = `
      <div style="display:flex;align-items:center;gap:10px;min-width:0;">
        <span style="background:${accent};color:#04131d;font-weight:900;font-size:12px;padding:4px 10px;border-radius:999px;letter-spacing:.05em;white-space:nowrap;">
          ${label}
        </span>
        <span style="font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12.5px;color:#e2e8f0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
          ${did}
        </span>
      </div>
      <span style="display:flex;align-items:center;gap:6px;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:11.5px;color:${accent};white-space:nowrap;">
        <span style="width:8px;height:8px;border-radius:50%;background:#10b981;box-shadow:0 0 8px #10b981;display:inline-block;"></span>
        ${url}
      </span>
    `;

    document.body.style.paddingTop = '54px';
    document.body.prepend(banner);
  }, { label, did, accent, url });
}

/**
 * Highlights the first element matching a CSS selector.
 *
 * @param {import('@playwright/test').Page} page - Target page.
 * @param {string} selector - CSS selector.
 * @param {string} [color] - Accent color.
 * @returns {Promise<boolean>} True when an element was highlighted.
 */
export async function highlightSelector(page, selector, color = '#22d3ee') {
  return page.evaluate(({ selector, color }) => {
    const el = document.querySelector(selector);
    if (!el) return false;
    el.style.transition = 'all .25s ease';
    el.style.outline = `2px solid ${color}`;
    el.style.boxShadow = `0 0 22px ${color}66`;
    el.style.borderRadius = '10px';
    return true;
  }, { selector, color });
}

/**
 * Highlights a live message row inside the Personal Stream list.
 *
 * @param {import('@playwright/test').Page} page - Target page.
 * @param {string} matchText - Text that identifies the row.
 * @param {{ color?: string, badge?: string }} [options] - Accent color and badge label.
 * @returns {Promise<boolean>} True when a row was highlighted.
 */
export async function highlightMessage(page, matchText, { color = '#22d3ee', badge = 'LIVE P2P' } = {}) {
  return page.evaluate(({ matchText, color, badge }) => {
    const rows = Array.from(document.querySelectorAll('#personal-message-list li'));
    const row = rows.find((li) => (li.textContent || '').includes(matchText));
    if (!row) return false;
    row.style.listStyle = 'none';
    row.style.margin = '10px 0';
    row.style.padding = '12px 14px';
    row.style.background = '#0f172a';
    row.style.border = `2px solid ${color}`;
    row.style.borderRadius = '10px';
    row.style.boxShadow = `0 0 24px ${color}66`;
    const tag = document.createElement('span');
    tag.textContent = badge;
    tag.style.cssText = `display:inline-block;margin-top:6px;padding:3px 9px;border-radius:999px;background:${color};color:#04131d;font-size:11px;font-weight:800;`;
    row.appendChild(document.createElement('br'));
    row.appendChild(tag);
    return true;
  }, { matchText, color, badge });
}

/**
 * Highlights a verified service card in the Verified Services stream.
 *
 * @param {import('@playwright/test').Page} page - Target page.
 * @param {string} title - Card title to match.
 * @param {{ color?: string, badge?: string }} [options] - Accent color and badge label.
 * @returns {Promise<boolean>} True when a card was highlighted.
 */
export async function highlightCard(page, title, { color = '#a855f7', badge = 'SIGNED ZERO-HTML CARD' } = {}) {
  return page.evaluate(({ title, color, badge }) => {
    const cards = Array.from(
      document.querySelectorAll('section[aria-labelledby="services-stream"] article')
    );
    const card = cards.find((el) => (el.textContent || '').includes(title));
    if (!card) return false;
    card.style.transition = 'all .25s ease';
    card.style.border = `2px solid ${color}`;
    card.style.borderRadius = '10px';
    card.style.padding = '12px 14px';
    card.style.background = '#0f172a';
    card.style.boxShadow = `0 0 24px ${color}66`;
    const tag = document.createElement('div');
    tag.textContent = badge;
    tag.style.cssText = `display:inline-block;margin-bottom:8px;padding:3px 9px;border-radius:999px;background:${color};color:#04131d;font-size:11px;font-weight:800;`;
    card.prepend(tag);
    return true;
  }, { title, color, badge });
}

/**
 * Highlights a status banner (dispatch confirmation or revocation receipt).
 *
 * @param {import('@playwright/test').Page} page - Target page.
 * @param {string} matchText - Text that identifies the banner.
 * @param {string} [color] - Accent color.
 * @returns {Promise<boolean>} True when a banner was highlighted.
 */
export async function highlightBanner(page, matchText, color = '#10b981') {
  return page.evaluate(({ matchText, color }) => {
    const banners = Array.from(document.querySelectorAll('.banner'));
    const banner = banners.find((el) => (el.textContent || '').includes(matchText));
    if (!banner) return false;
    banner.style.transition = 'all .25s ease';
    banner.style.border = `2px solid ${color}`;
    banner.style.boxShadow = `0 0 22px ${color}66`;
    banner.style.borderRadius = '10px';
    banner.style.fontWeight = '700';
    return true;
  }, { matchText, color });
}
