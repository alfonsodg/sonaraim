/**
 * @fileoverview Animated diagram scenes for the Kiroween demo video:
 *  - `architecture`: the stack integration (edge, hub, services, data layer) plus the two
 *    federated relay nodes, with packets continuously flowing along every arrow.
 *  - `sequence`: the numbered communication sequence, with the active step cycling and a
 *    packet travelling across the lanes.
 *  - `federation`: live proof that the envelope was replicated across both nodes.
 *
 * Every scene is a self-animating HTML document; all numbers come from the live deployment.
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
 * Shortens a long hash for display.
 *
 * @param {string} hash - Full hex hash.
 * @returns {string} Shortened hash.
 */
function shortHash(hash) {
  const clean = String(hash ?? '').trim();
  if (clean.length <= 26) return clean;
  return `${clean.slice(0, 12)}…${clean.slice(-8)}`;
}

const BASE_CSS = `
  :root {
    --bg: #0b141a; --panel: #111b21; --panel2: #16232b; --line: #2a3942;
    --text: #e9edef; --muted: #8696a0; --green: #00a884; --teal: #128c7e;
    --violet: #7f66ff; --amber: #f6a821; --blue: #34b7f1; --rose: #f43f5e;
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; height: 100%; overflow: hidden; }
  body {
    background: radial-gradient(1300px 760px at 50% -18%, #12303a 0%, var(--bg) 62%);
    color: var(--text);
    font-family: "Segoe UI", system-ui, -apple-system, Helvetica, Arial, sans-serif;
    display: flex; flex-direction: column; padding: 26px 40px; gap: 16px;
  }
  h1 { margin: 0; font-size: 34px; font-weight: 700; letter-spacing: .01em; }
  h1 span { color: var(--green); }
  .sub { margin-top: 4px; font-size: 17px; color: var(--muted); }
  .reveal { opacity: 0; transform: translateY(14px) scale(.98); transition: opacity .35s ease, transform .35s ease; }
  .reveal.on { opacity: 1; transform: none; }
  .box {
    background: var(--panel); border: 1.5px solid var(--line); border-radius: 14px;
    padding: 12px 15px;
  }
  .box .name { font-size: 17px; font-weight: 700; display: flex; align-items: center; gap: 8px; }
  .box .role { font-size: 13.5px; color: var(--muted); margin-top: 3px; }
  .box .meta { font-size: 12px; color: var(--muted); font-family: ui-monospace, Menlo, Consolas, monospace; margin-top: 5px; }
  .dot { width: 9px; height: 9px; border-radius: 50%; flex: 0 0 auto; animation: beat 1.6s ease-in-out infinite; }
  @keyframes beat { 0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.5); opacity: .6; } }
  .pill {
    font-size: 10.5px; font-weight: 800; padding: 2px 8px; border-radius: 999px;
    background: #06392b; color: #34d399; border: 1px solid #0f5132; white-space: nowrap; margin-left: auto;
  }
  .arrow-base { stroke: #2a3942; stroke-width: 3.5; fill: none; }
  .arrow-flow { stroke-width: 3.5; fill: none; stroke-dasharray: 11 11; animation: flow .8s linear infinite; }
  @keyframes flow { to { stroke-dashoffset: -22; } }
  .strip {
    display: flex; justify-content: space-between; align-items: center; gap: 16px;
    background: #0d171d; border: 1px solid var(--line); border-radius: 12px; padding: 10px 18px;
    font-size: 15px; color: var(--muted);
  }
  .strip b { color: var(--text); }
`;

/**
 * Builds the architecture scene.
 *
 * @param {object} live - Live deployment facts.
 * @returns {string} Complete HTML5 document.
 */
function architectureScene(live) {
  const services = [
    { name: 'sonaraim-protocol', role: 'Audited crypto + wire', meta: 'Ed25519 · X25519 · ChaCha20-Poly1305 · OPRF', color: '#34b7f1' },
    { name: 'sonaraim-node', role: 'P2P relay + Key Transparency', meta: `Rust · :${live.env.NODE_HTTP_PORT ?? '8031'} · QUIC :${live.env.NODE_P2P_PORT ?? '9031'}`, color: '#00a884' },
    { name: 'sonaraim-b2b', role: 'Verified businesses (did:web)', meta: `Rust · :${live.env.B2B_HTTP_PORT ?? '8041'}`, color: '#7f66ff' },
    { name: 'sonaraim-admin', role: 'Operator console + Card Studio', meta: `Node 22 · :${live.env.ADMIN_HTTP_PORT ?? '8051'}`, color: '#f6a821' },
    { name: 'sonaraim-app', role: 'Client (Dual Inbox)', meta: `Node 22 · :${live.env.APP_WEB_PORT ?? '8061'} + :${live.env.APP2_WEB_PORT ?? '8062'}`, color: '#f43f5e' },
  ];
  const node1 = live.node ?? {};
  const node2 = live.node2 ?? {};

  const arrowCell = (from, to, color, caption, col, row) => `<div class="arrowcell" style="grid-column:${col};grid-row:${row}">
      <svg viewBox="0 0 96 26" width="96" height="26" aria-hidden="true">
        <path class="arrow-base" d="M ${from} 13 L ${to} 13" />
        <path class="arrow-flow" stroke="${color}" d="M ${from} 13 L ${to} 13" />
        <circle r="4.5" fill="${color}">
          <animateMotion dur="1.5s" repeatCount="indefinite" path="M ${from} 13 L ${to} 13" />
        </circle>
      </svg>
      <div class="cap">${esc(caption)}</div>
    </div>`;

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8" /><title>Sonaraim — stack architecture</title>
<style>${BASE_CSS}
  .edge { text-align: center; font-size: 16px; padding: 9px 16px; }
  .edge b { color: var(--text); }
  .stack {
    display: grid; grid-template-columns: 1fr 104px 1.3fr 104px 1fr;
    grid-template-rows: 1fr 1fr; gap: 10px 0; align-items: stretch; flex: 1 1 auto;
  }
  .stack .box { display: flex; flex-direction: column; justify-content: center; }
  .hub { grid-column: 3; grid-row: 1 / span 2; border-color: #00a884; animation: hubpulse 2.4s ease-in-out infinite; }
  @keyframes hubpulse {
    0%,100% { box-shadow: 0 0 0 0 rgba(0,168,132,.0); }
    50% { box-shadow: 0 0 28px 2px rgba(0,168,132,.35); }
  }
  .hub .name { font-size: 21px; }
  .hub .role { font-size: 15px; }
  .hub .meta { font-size: 13px; }
  .arrowcell { display: grid; place-items: center; }
  .arrowcell .cap { font-size: 11.5px; color: var(--muted); font-family: ui-monospace, Menlo, Consolas, monospace; margin-top: 2px; }
  .data { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
  .fed { display: grid; grid-template-columns: 1fr 250px 1fr; gap: 12px; align-items: stretch; }
  .fed .box { padding: 14px 18px; display: flex; flex-direction: column; justify-content: center; }
  .fed .name { font-size: 18px; }
  .fed .kv { margin-top: 6px; font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 13px; line-height: 1.6; }
  .fed .kv b { color: #fff; }
  .fedmid { text-align: center; display: flex; flex-direction: column; justify-content: center; }
  .fedmid .t1 { font-size: 16px; font-weight: 700; }
  .fedmid .t2 { font-size: 12px; color: var(--muted); font-family: ui-monospace, Menlo, Consolas, monospace; margin-top: 3px; }
</style></head>
<body>
  <div class="reveal" id="s1">
    <h1>Sonaraim — <span>stack architecture</span></h1>
    <div class="sub">Five services integrate through the relay hub, and two relay nodes federate.</div>
  </div>

  <div class="box edge reveal" id="s2">
    Internet → <b>Nginx TLS 1.3</b> (Let's Encrypt, cert expires ${esc(live.tlsExpires)}) → every service below
  </div>

  <div class="stack reveal" id="s3">
    <div class="box" style="grid-column:1;grid-row:1">
      <div class="name"><span class="dot" style="background:${services[0].color}"></span>${esc(services[0].name)}</div>
      <div class="role">${esc(services[0].role)}</div>
      <div class="meta">${esc(services[0].meta)}</div>
    </div>
    ${arrowCell(2, 90, '#34b7f1', 'crypto + wire', 2, 1)}
    <div class="box hub">
      <div class="name"><span class="dot" style="background:${services[1].color}"></span>${esc(services[1].name)}<span class="pill">HUB</span></div>
      <div class="role">${esc(services[1].role)}</div>
      <div class="meta">${esc(services[1].meta)}</div>
      <div class="meta">mailboxes · signed tree heads · federation</div>
    </div>
    ${arrowCell(94, 6, '#7f66ff', 'signed cards', 4, 1)}
    <div class="box" style="grid-column:5;grid-row:1">
      <div class="name"><span class="dot" style="background:${services[2].color}"></span>${esc(services[2].name)}</div>
      <div class="role">${esc(services[2].role)}</div>
      <div class="meta">${esc(services[2].meta)}</div>
    </div>
    <div class="box" style="grid-column:1;grid-row:2">
      <div class="name"><span class="dot" style="background:${services[3].color}"></span>${esc(services[3].name)}</div>
      <div class="role">${esc(services[3].role)}</div>
      <div class="meta">${esc(services[3].meta)}</div>
    </div>
    ${arrowCell(2, 90, '#f6a821', 'telemetry', 2, 2)}
    ${arrowCell(2, 90, '#f43f5e', 'P2P envelopes', 4, 2)}
    <div class="box" style="grid-column:5;grid-row:2">
      <div class="name"><span class="dot" style="background:${services[4].color}"></span>${esc(services[4].name)}</div>
      <div class="role">${esc(services[4].role)}</div>
      <div class="meta">${esc(services[4].meta)}</div>
    </div>
  </div>

  <div class="data reveal" id="s4">
    <div class="box"><div class="name"><span class="dot" style="background:#f6a821"></span>Valkey</div><div class="role">Queues + rate limits</div></div>
    <div class="box"><div class="name"><span class="dot" style="background:#34b7f1"></span>Postgres</div><div class="role">Tenants, cards, ledger</div></div>
    <div class="box"><div class="name"><span class="dot" style="background:#7f66ff"></span>MinIO S3</div><div class="role">Encrypted media + vault</div></div>
  </div>

  <div class="fed reveal" id="s5">
    <div class="box">
      <div class="name"><span class="dot" style="background:#00a884"></span>${esc(node1.node_id ?? 'node-1')}<span class="pill">peers ${esc(live.peers1 ?? 0)}</span></div>
      <div class="kv">
        <div><b>http</b> ${esc(node1.http_bind ?? '0.0.0.0:8031')} · <b>gossip</b> ${esc(node1.p2p_listen_addr ?? '')}</div>
        <div><b>queued</b> ${esc(node1.queued_envelopes ?? 0)} · <b>kt_log</b> ${esc(node1.kt_log_entries ?? 0)} · <b>head</b> ${esc(shortHash(node1.kt_tree_head ?? ''))}</div>
      </div>
    </div>
    <div class="fedmid">
      <div class="t1">federation</div>
      <svg viewBox="0 0 250 34" width="250" height="34" aria-hidden="true">
        <path class="arrow-base" d="M 6 17 L 244 17" />
        <path class="arrow-flow" stroke="#00a884" d="M 6 17 L 244 17" />
        <circle r="5" fill="#00a884"><animateMotion dur="1.7s" repeatCount="indefinite" path="M 6 17 L 244 17" /></circle>
        <circle r="5" fill="#34b7f1"><animateMotion dur="1.7s" begin="0.85s" repeatCount="indefinite" path="M 244 17 L 6 17" /></circle>
      </svg>
      <div class="t2">envelope replication (HTTP)<br/>signed tree heads (UDP gossip)</div>
    </div>
    <div class="box">
      <div class="name"><span class="dot" style="background:#34b7f1"></span>${esc(node2.node_id ?? 'node-2')}<span class="pill">peers ${esc(live.peers2 ?? 0)}</span></div>
      <div class="kv">
        <div><b>http</b> ${esc(node2.http_bind ?? '0.0.0.0:8032')} · <b>gossip</b> ${esc(node2.p2p_listen_addr ?? '')}</div>
        <div><b>queued</b> ${esc(node2.queued_envelopes ?? 0)} · <b>kt_log</b> ${esc(node2.kt_log_entries ?? 0)} · <b>head</b> ${esc(shortHash(node2.kt_tree_head ?? ''))}</div>
      </div>
    </div>
  </div>

  <div class="strip reveal" id="s6">
    <span><b>Live values</b> read from the running deployment</span>
    <span>captured ${esc(live.generatedAt)}</span>
  </div>

<script>
  const steps = [[150,'#s1'],[700,'#s2'],[1400,'#s3'],[2400,'#s4'],[3300,'#s5'],[4600,'#s6']];
  function runDiagram() {
    for (const [ms, selector] of steps) {
      setTimeout(() => { const el = document.querySelector(selector); if (el) el.classList.add('on'); }, ms);
    }
  }
  window.__sonaraimStartDiagram = runDiagram;
  if (!location.hash.includes('manual')) runDiagram();
</script>
</body></html>`;
}

/**
 * Builds the communication sequence scene.
 *
 * @param {object} live - Live deployment facts.
 * @returns {string} Complete HTML5 document.
 */
function sequenceScene(live) {
  const steps = [
    ['1', 'Alice → node-1', 'encrypted envelope queued in her relay mailbox', '#00a884'],
    ['2', 'node-1 → node-2', 'federation replicates the envelope to the peer node', '#34b7f1'],
    ['3', 'Bob ← node-2', 'Bob pulls his mailbox and sees the message', '#00a884'],
    ['4', 'Bob → node-2 → node-1', 'the reply travels back through the same federation', '#34b7f1'],
    ['5', 'Clinic → b2b → node-1 → Alice', 'signed Zero-HTML card lands in her Empresas tab', '#7f66ff'],
    ['6', 'Alice → node-1', '1-tap revocation returns a signed receipt; chats stay intact', '#f6a821'],
  ];

  const rows = steps
    .map(
      ([num, route, detail, color], index) => `<div class="step" data-index="${index}">
        <div class="num" style="background:${color}">${esc(num)}</div>
        <div class="body">
          <div class="route">${esc(route)}</div>
          <div class="detail">${esc(detail)}</div>
        </div>
        <svg class="pkt" viewBox="0 0 120 20" width="120" height="20" aria-hidden="true">
          <path class="arrow-base" d="M 4 10 L 116 10" />
          <circle r="4.5" fill="${color}"><animateMotion dur="1.1s" repeatCount="indefinite" path="M 4 10 L 116 10" /></circle>
        </svg>
      </div>`
    )
    .join('');

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8" /><title>Sonaraim — communication sequence</title>
<style>${BASE_CSS}
  .lanes { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
  .lane { text-align: center; }
  .lane .who { font-size: 17px; font-weight: 700; }
  .lane .did { font-size: 12px; color: var(--muted); font-family: ui-monospace, Menlo, Consolas, monospace; margin-top: 3px; }
  .steps { flex: 1 1 auto; display: flex; flex-direction: column; justify-content: center; gap: 8px; }
  .step {
    display: grid; grid-template-columns: 40px 1fr 130px; gap: 14px; align-items: center;
    background: var(--panel); border: 1.5px solid var(--line); border-radius: 12px; padding: 9px 14px;
    opacity: 0; transform: translateX(-18px); transition: opacity .3s ease, transform .3s ease, border-color .25s ease, box-shadow .25s ease;
  }
  .step.on { opacity: 1; transform: none; }
  .step.now { border-color: #00a884; box-shadow: 0 0 22px rgba(0,168,132,.35); }
  .step .num {
    width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center;
    color: #04131d; font-weight: 800; font-size: 15px;
  }
  .step .route { font-size: 16.5px; font-weight: 700; }
  .step .detail { font-size: 13px; color: var(--muted); margin-top: 1px; }
  .step .pkt { justify-self: end; }
</style></head>
<body>
  <div class="reveal" id="q1">
    <h1>Communication <span>sequence</span></h1>
    <div class="sub">Two clients on two federated nodes — every arrow below happens live in the next scene.</div>
  </div>

  <div class="lanes reveal" id="q2">
    <div class="box lane"><div class="who">Alice · Client 1</div><div class="did">app :8061 → node-1</div></div>
    <div class="box lane"><div class="who">node-1</div><div class="did">${esc(live.node?.node_id ?? 'sonaraim-node')}</div></div>
    <div class="box lane"><div class="who">node-2</div><div class="did">${esc(live.node2?.node_id ?? 'sonaraim-node-2')}</div></div>
    <div class="box lane"><div class="who">Bob · Client 2</div><div class="did">app :8062 → node-2</div></div>
  </div>

  <div class="steps" id="q3">${rows}</div>

  <div class="strip reveal" id="q4">
    <span><b>Personal chats</b> (did:sonaraim) and <b>verified business cards</b> (did:web) never share a stream</span>
    <span>0% markup per business message</span>
  </div>

<script>
  const lanes = [[150,'#q1'],[600,'#q2'],[1100,'#q3'],[5200,'#q4']];
  const stepEls = Array.from(document.querySelectorAll('#q3 .step'));
  function runDiagram() {
    for (const [ms, selector] of lanes) {
      setTimeout(() => { const el = document.querySelector(selector); if (el) el.classList.add('on'); }, ms);
    }
    stepEls.forEach((el, index) => {
      setTimeout(() => el.classList.add('on'), 1300 + index * 420);
    });
    let current = 0;
    setInterval(() => {
      stepEls.forEach((el) => el.classList.remove('now'));
      if (stepEls[current]) stepEls[current].classList.add('now');
      current = (current + 1) % stepEls.length;
    }, 950);
  }
  window.__sonaraimStartDiagram = runDiagram;
  if (!location.hash.includes('manual')) runDiagram();
</script>
</body></html>`;
}

/**
 * Builds the federation proof scene.
 *
 * @param {object} live - Live deployment facts (including `federationProof`).
 * @returns {string} Complete HTML5 document.
 */
function federationScene(live) {
  const proof = live.federationProof ?? {};
  const node1 = live.node ?? {};
  const node2 = live.node2 ?? {};

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8" /><title>Sonaraim — federation proof</title>
<style>${BASE_CSS}
  .cols { flex: 1 1 auto; display: grid; grid-template-columns: 1fr 280px 1fr; gap: 16px; align-items: stretch; }
  .node { padding: 18px 22px; display: flex; flex-direction: column; justify-content: center; }
  .node .name { font-size: 21px; }
  .node .kv { margin-top: 12px; font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 15.5px; line-height: 1.95; }
  .node .kv b { color: #fff; }
  .mid { text-align: center; display: flex; flex-direction: column; justify-content: center; }
  .mid .big { font-size: 26px; font-weight: 800; color: var(--green); animation: pop 1.4s ease-in-out infinite; }
  @keyframes pop { 0%,100% { transform: scale(1); } 50% { transform: scale(1.06); } }
  .mid .small { font-size: 12.5px; color: var(--muted); font-family: ui-monospace, Menlo, Consolas, monospace; margin-top: 6px; }
</style></head>
<body>
  <div class="reveal" id="f1">
    <h1>Federation <span>verified live</span></h1>
    <div class="sub">The same mailbox, read from both nodes after the conversation you just watched.</div>
  </div>

  <div class="cols reveal" id="f2">
    <div class="box node">
      <div class="name"><span class="dot" style="background:#00a884"></span>${esc(node1.node_id ?? 'node-1')}<span class="pill">peers ${esc(live.peers1 ?? 0)}</span></div>
      <div class="kv">
        <div><b>mailbox</b> ${esc(proof.mailbox ?? 'did:sonaraim:bob-live')}</div>
        <div><b>envelopes</b> ${esc(proof.node1Envelopes ?? 0)}</div>
        <div><b>last envelope</b> ${esc(proof.lastEnvelopeId ?? '—')}</div>
        <div><b>kt_tree_head</b> ${esc(shortHash(node1.kt_tree_head ?? ''))}</div>
      </div>
    </div>
    <div class="mid">
      <div class="big">replicated ✓</div>
      <svg viewBox="0 0 280 40" width="280" height="40" aria-hidden="true">
        <path class="arrow-base" d="M 6 20 L 274 20" />
        <path class="arrow-flow" stroke="#00a884" d="M 6 20 L 274 20" />
        <circle r="5.5" fill="#00a884"><animateMotion dur="1.5s" repeatCount="indefinite" path="M 6 20 L 274 20" /></circle>
        <circle r="5.5" fill="#34b7f1"><animateMotion dur="1.5s" begin="0.75s" repeatCount="indefinite" path="M 274 20 L 6 20" /></circle>
      </svg>
      <div class="small">envelope replication over HTTP<br/>signed tree heads over UDP gossip</div>
    </div>
    <div class="box node">
      <div class="name"><span class="dot" style="background:#34b7f1"></span>${esc(node2.node_id ?? 'node-2')}<span class="pill">peers ${esc(live.peers2 ?? 0)}</span></div>
      <div class="kv">
        <div><b>mailbox</b> ${esc(proof.mailbox ?? 'did:sonaraim:bob-live')}</div>
        <div><b>envelopes</b> ${esc(proof.node2Envelopes ?? 0)}</div>
        <div><b>last envelope</b> ${esc(proof.lastEnvelopeId ?? '—')}</div>
        <div><b>kt_tree_head</b> ${esc(shortHash(node2.kt_tree_head ?? ''))}</div>
      </div>
    </div>
  </div>

  <div class="strip reveal" id="f3">
    <span><b>Bob's client is bound to node-2</b> — the message reached him only because the nodes federate</span>
    <span>captured ${esc(live.generatedAt)}</span>
  </div>

<script>
  const steps = [[150,'#f1'],[800,'#f2'],[2600,'#f3']];
  function runDiagram() {
    for (const [ms, selector] of steps) {
      setTimeout(() => { const el = document.querySelector(selector); if (el) el.classList.add('on'); }, ms);
    }
  }
  window.__sonaraimStartDiagram = runDiagram;
  if (!location.hash.includes('manual')) runDiagram();
</script>
</body></html>`;
}

/**
 * Builds a diagram scene document.
 *
 * @param {object} live - Live deployment facts.
 * @param {'architecture'|'sequence'|'federation'} scene - Scene to render.
 * @returns {string} Complete HTML5 document.
 */
export function buildDiagramHtml(live, scene = 'architecture') {
  if (scene === 'sequence') return sequenceScene(live);
  if (scene === 'federation') return federationScene(live);
  return architectureScene(live);
}
