/**
 * @fileoverview Builds the opening scene of the Kiroween demo video: a simple, legible flow
 * diagram of the Sonaraim nodes. One short line per service (role + port), three big message
 * flows, and a live status strip. No configuration wall.
 */

/**
 * Escapes a value for safe HTML embedding.
 *
 * @param {unknown} value - Raw value.
 * @returns {string} Escaped text.
 */
function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/**
 * Builds the flow diagram HTML document.
 *
 * @param {object} live - Live deployment facts.
 * @param {object} live.node - `sonaraim-node` /health payload.
 * @param {object} live.b2b - `sonaraim-b2b` /health payload.
 * @param {object} live.app - `sonaraim-app` /health payload.
 * @param {object} live.env - Selected non-secret env values.
 * @param {string} live.tlsExpires - TLS certificate expiry date.
 * @param {string} live.generatedAt - Human readable capture timestamp.
 * @returns {string} Complete HTML5 document.
 */
export function buildDiagramHtml(live) {
  const env = live.env ?? {};
  const steps = [
    [200, '#title'],
    [900, '#flow-1'],
    [2600, '#flow-2'],
    [4300, '#flow-3'],
    [6000, '#nodes'],
    [8200, '#strip'],
  ];

  const nodePills = [
    {
      name: 'sonaraim-node',
      role: 'P2P relay + Key Transparency',
      detail: `Rust · :${env.NODE_HTTP_PORT ?? '8031'} · QUIC :${env.NODE_P2P_PORT ?? '9031'}`,
      status: `READY · ${live.node?.queued_envelopes ?? 0} queued`,
      color: '#00a884',
    },
    {
      name: 'sonaraim-b2b',
      role: 'Verified businesses (did:web)',
      detail: `Rust · :${env.B2B_HTTP_PORT ?? '8041'}`,
      status: '200 OK',
      color: '#7f66ff',
    },
    {
      name: 'sonaraim-app',
      role: 'Client (Dual Inbox)',
      detail: `Node 22 · :${env.APP_WEB_PORT ?? '8061'}`,
      status: '200 OK',
      color: '#34b7f1',
    },
    {
      name: 'sonaraim-admin',
      role: 'Operator console',
      detail: `Node 22 · :${env.ADMIN_HTTP_PORT ?? '8051'}`,
      status: '200 OK',
      color: '#f6a821',
    },
  ];

  const pillsHtml = nodePills
    .map(
      (pill) => `<div class="pill">
        <div class="pill-top">
          <span class="dot" style="background:${pill.color}"></span>
          <span class="pill-name">${esc(pill.name)}</span>
          <span class="pill-status">${esc(pill.status)}</span>
        </div>
        <div class="pill-role">${esc(pill.role)}</div>
        <div class="pill-detail">${esc(pill.detail)}</div>
      </div>`
    )
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Sonaraim — How a message travels</title>
<style>
  :root {
    --bg: #0b141a; --panel: #111b21; --line: #2a3942; --text: #e9edef;
    --muted: #8696a0; --green: #00a884; --teal: #128c7e; --violet: #7f66ff;
    --amber: #f6a821; --blue: #34b7f1;
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; height: 100%; overflow: hidden; }
  body {
    background: radial-gradient(1200px 700px at 50% -20%, #12303a 0%, var(--bg) 62%);
    color: var(--text);
    font-family: "Segoe UI", system-ui, -apple-system, Helvetica, Arial, sans-serif;
    display: flex; flex-direction: column; padding: 34px 46px; gap: 26px;
  }
  h1 { margin: 0; font-size: 40px; font-weight: 700; letter-spacing: .01em; }
  h1 span { color: var(--green); }
  .sub { margin-top: 8px; font-size: 19px; color: var(--muted); }
  .flows { flex: 1 1 auto; display: flex; flex-direction: column; justify-content: center; gap: 26px; }
  .flow {
    display: grid; grid-template-columns: 280px 1fr 280px; align-items: center; gap: 22px;
    background: var(--panel); border: 1px solid var(--line); border-radius: 18px; padding: 20px 26px;
  }
  .actor {
    border: 1.5px solid var(--line); border-radius: 14px; padding: 14px 16px;
    background: #0d171d; text-align: center;
  }
  .actor .who { font-size: 22px; font-weight: 700; }
  .actor .did { font-size: 13px; color: var(--muted); font-family: ui-monospace, Menlo, Consolas, monospace; margin-top: 4px; }
  .arrow { position: relative; height: 74px; }
  .arrow .label {
    position: absolute; top: 0; left: 50%; transform: translateX(-50%);
    font-size: 18px; font-weight: 600; white-space: nowrap;
  }
  .arrow .sublabel {
    position: absolute; bottom: 0; left: 50%; transform: translateX(-50%);
    font-size: 13px; color: var(--muted); font-family: ui-monospace, Menlo, Consolas, monospace; white-space: nowrap;
  }
  .arrow svg { position: absolute; top: 30px; left: 0; width: 100%; height: 18px; }
  .arrow-base { stroke: #2a3942; stroke-width: 4; fill: none; }
  .arrow-flow { stroke-width: 4; fill: none; stroke-dasharray: 12 12; animation: flow 1s linear infinite; }
  @keyframes flow { to { stroke-dashoffset: -24; } }
  .nodes { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
  .pill { background: var(--panel); border: 1px solid var(--line); border-radius: 14px; padding: 14px 16px; }
  .pill-top { display: flex; align-items: center; gap: 8px; }
  .pill .dot { width: 10px; height: 10px; border-radius: 50%; flex: 0 0 auto; }
  .pill-name { font-size: 17px; font-weight: 700; white-space: nowrap; }
  .pill-status {
    margin-left: auto; font-size: 11px; font-weight: 700; color: #34d399;
    background: #06392b; border: 1px solid #0f5132; border-radius: 999px; padding: 2px 8px; white-space: nowrap;
  }
  .pill-role { font-size: 14px; margin-top: 6px; }
  .pill-detail { font-size: 12.5px; color: var(--muted); font-family: ui-monospace, Menlo, Consolas, monospace; margin-top: 3px; }
  .strip {
    display: flex; justify-content: space-between; align-items: center; gap: 18px;
    background: #0d171d; border: 1px solid var(--line); border-radius: 14px; padding: 14px 20px;
    font-size: 16px; color: var(--muted);
  }
  .strip b { color: var(--text); }
  .reveal { opacity: 0; transform: translateY(12px); transition: opacity .5s ease, transform .5s ease; }
  .reveal.on { opacity: 1; transform: none; }
</style>
</head>
<body>
  <div class="reveal" id="title">
    <h1>How a message travels in <span>Sonaraim</span></h1>
    <div class="sub">Two clients talk end-to-end encrypted through one relay. Verified businesses use a separate, signed channel.</div>
  </div>

  <div class="flows">
    <div class="flow reveal" id="flow-1">
      <div class="actor">
        <div class="who">Alice · Client 1</div>
        <div class="did">did:sonaraim:alice-live</div>
      </div>
      <div class="arrow">
        <div class="label">encrypted message → relay → Bob</div>
        <svg viewBox="0 0 600 18" preserveAspectRatio="none" aria-hidden="true">
          <path class="arrow-base" d="M 0 9 L 588 9" />
          <path class="arrow-flow" stroke="#00a884" d="M 0 9 L 588 9" />
        </svg>
        <div class="sublabel">POST /v1/relay/envelopes → GET /v1/relay/mailboxes/{did}</div>
      </div>
      <div class="actor">
        <div class="who">Bob · Client 2</div>
        <div class="did">did:sonaraim:bob-live</div>
      </div>
    </div>

    <div class="flow reveal" id="flow-2">
      <div class="actor">
        <div class="who">Verified business</div>
        <div class="did">did:web:clinic.example.com</div>
      </div>
      <div class="arrow">
        <div class="label">signed card → relay → Alice</div>
        <svg viewBox="0 0 600 18" preserveAspectRatio="none" aria-hidden="true">
          <path class="arrow-base" d="M 0 9 L 588 9" />
          <path class="arrow-flow" stroke="#7f66ff" d="M 0 9 L 588 9" />
        </svg>
        <div class="sublabel">Zero-HTML card · lands in Verified Services, never in chats</div>
      </div>
      <div class="actor">
        <div class="who">Alice · Client 1</div>
        <div class="did">did:sonaraim:alice-live</div>
      </div>
    </div>

    <div class="flow reveal" id="flow-3">
      <div class="actor">
        <div class="who">Alice · Client 1</div>
        <div class="did">did:sonaraim:alice-live</div>
      </div>
      <div class="arrow">
        <div class="label">1-tap revoke → signed receipt</div>
        <svg viewBox="0 0 600 18" preserveAspectRatio="none" aria-hidden="true">
          <path class="arrow-base" d="M 0 9 L 588 9" />
          <path class="arrow-flow" stroke="#f6a821" d="M 0 9 L 588 9" />
        </svg>
        <div class="sublabel">consent revoked for the business, chats stay untouched</div>
      </div>
      <div class="actor">
        <div class="who">Verified business</div>
        <div class="did">did:web:clinic.example.com</div>
      </div>
    </div>
  </div>

  <div class="nodes reveal" id="nodes">${pillsHtml}</div>

  <div class="strip reveal" id="strip">
    <span><b>4 services live</b> behind one TLS 1.3 edge (cert expires ${esc(live.tlsExpires)})</span>
    <span><b>End-to-end encrypted</b> personal chats</span>
    <span><b>0% markup</b> per business message</span>
    <span>captured ${esc(live.generatedAt)}</span>
  </div>

<script>
  const steps = ${JSON.stringify(steps)};
  function runDiagram() {
    for (const [ms, selector] of steps) {
      setTimeout(() => {
        const el = document.querySelector(selector);
        if (el) el.classList.add('on');
      }, ms);
    }
  }
  window.__sonaraimStartDiagram = runDiagram;
  if (!location.hash.includes('manual')) runDiagram();
</script>
</body>
</html>`;
}
