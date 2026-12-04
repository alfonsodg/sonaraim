/**
 * @fileoverview Browser-side helper used by the Kiroween demo recorder: a click ripple, because
 * the X11 cursor does not move when Playwright drives input over CDP. No banners, badges or
 * highlights are injected — the take shows the real product UI only.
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
          `left:${event.clientX - 24}px`,
          `top:${event.clientY - 24}px`,
          'width:48px',
          'height:48px',
          'border-radius:50%',
          'border:3px solid #facc15',
          'background:rgba(250,204,21,0.2)',
          'z-index:2147483646',
          'pointer-events:none',
          'transition:transform .45s ease-out, opacity .45s ease-out',
          'transform:scale(0.35)',
          'opacity:1',
        ].join(';');
        document.body.appendChild(ring);
        requestAnimationFrame(() => {
          ring.style.transform = 'scale(1.45)';
          ring.style.opacity = '0';
        });
        setTimeout(() => ring.remove(), 600);
      },
      true
    );
  });
}
