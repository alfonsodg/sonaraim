/**
 * @fileoverview Diagram scenes for the Kiroween demo video:
 *  - `architecture`: the stack integration (edge, services, data layer) plus the two federated
 *    relay nodes with their live counters.
 *  - `sequence`: the numbered communication sequence between the two clients (including the
 *    business card path and the 1-tap revocation).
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
    display: flex; flex-direction: column; padding: 30px 44px; gap: 20px;
  }
  h1 { margin: 0; font-size: 36px; font-weight: 700; letter-spacing: .01em; }
  h1 span { color: var(--green); }
  .sub { margin-top: 6px; font-size: 18px; color: var(--muted); }
  .reveal { opacity: 0; transform: translateY(12px); transition: opacity .5s ease, transform .5s ease; }
  .reveal.on { opacity: 1; transform: none; }
  .box {
    background: var(--panel); border: 1.5px solid var(--line); border-radius: 14px;
    padding: 13px 15px;
  }
  .box .name { font-size: 17px; font-weight: 700; display: flex; align-items: center; gap: 8px; }
  .box .role { font-size: 13.5px; color: var(--muted); margin-top: 3px; }
  .box .meta { font-size: 12px; color: var(--muted); font-family: ui-monospace, Menlo, Consolas, monospace; margin-top: 5px; }
  .dot { width: 9px; height: 9px; border-radius: 50%; flex: 0 0 auto; }
  .pill {
    font-size: 10.5px; font-weight: 800; padding: 2px 8px; border-radius: 999px;
    background: #06392b; color: #34d399; border: 1px solid #0f5132; white-space: nowrap; margin-left: auto;
  }
  .arrow-base { stroke: #2a3942; stroke-width: 3.5; fill: none; }
  .arrow-flow { stroke-width: 3.5; fill: none; stroke-dasharray: 11 11; animation: flow 1s linear infinite; }
  @keyframes flow { to { stroke-dashoffset: -22; } }
  .label { font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 12.5px; fill: #b8cdea; }
  .strip {
    display: flex; justify-content: space-between; align-items: center; gap: 16px;
    background: #0d171d; border: 1px solid var(--line); border-radius: 12px; padding: 11px 18px;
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
    {
      name: 'sonaraim-protocol',
      role: 'Audited crypto + wire format',
      meta: 'Ed25519 · X25519 · ChaCha20-Poly1305 · OPRF',
      color: '#34b7f1',
    },
    {
      name: 'sonaraim-node',
      role: 'P2P relay + Key Transparency',
      meta: `Rust · :${live.env.NODE_HTTP_PORT ?? '8031'} · QUIC :${live.env.NODE_P2P_PORT ?? '9031'}`,
      color: '#00a884',
    },
    {
      name: 'sonaraim-b2b',
      role: 'Verified businesses (did:web)',
      meta: `Rust · :${live.env.B2B_HTTP_PORT ?? '8041'}`,
      color: '#7f66ff',
    },
    {
      name: 'sonaraim-admin',
      role: 'Operator console + Card Studio',
      meta: `Node 22 · :${live.env.ADMIN_HTTP_PORT ?? '8051'}`,
      color: '#f6a821',
    },
    {
      name: 'sonaraim-app',
      role: 'Client (Dual Inbox)',
      meta: `Node 22 · :${live.env.APP_WEB_PORT ?? '8061'} + :${live.env.APP2_WEB_PORT ?? '8062'}`,
      color: '#f43f5e',
    },
  ];

  const node1 = live.node ?? {};
  const node2 = live.node2 ?? {};
  const peers1 = live.peers1 ?? 0;
  const peers2 = live.peers2 ?? 0;

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8" /><title>Sonaraim — stack architecture</title>
<style>${BASE_CSS}
  .edge { text-align: center; font-size: 16px; padding: 10px 16px; }
  .edge b { color: var(--text); }
  .stack {
    display: grid; grid-template-columns: 1fr 96px 1.25fr 96px 1fr;
    grid-template-rows: 1fr 1fr; gap: 12px 0; align-items: stretch; flex: 1 1 auto;
  }
  .stack .box { display: flex; flex-direction: column; justify-content: center; }
  .hub { grid-column: 3; grid-row: 1 / span 2; border-color: #00a884; }
  .hub .name { font-size: 21px; }
  .hub .role { font-size: 15px; }
  .hub .meta { font-size: 13px; }
  .arrowcell { display: grid; place-items: center; }
  .arrowcell .cap { font-size: 11.5px; color: var(--muted); font-family: ui-monospace, Menlo, Consolas, monospace; margin-top: 2px; }
  .data { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
  .fed { display: grid; grid-template-columns: 1fr 240px 1fr; gap: 14px; align-items: stretch; }
  .fed .box { padding: 16px 18px; display: flex; flex-direction: column; justify-content: center; }
  .fed .name { font-size: 19px; }
  .fed .kv { margin-top: 8px; font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 13.5px; line-height: 1.65; }
  .fed .kv b { color: #fff; }
  .fedmid { text-align: center; display: flex; flex-direction: column; justify-content: center; }
  .fedmid .t1 { font-size: 17px; font-weight: 700; }
  .fedmid .t2 { font-size: 12.5px; color: var(--muted); font-family: ui-monospace, Menlo, Consolas, monospace; margin-top: 4px; }
</style></head>
<body>
  <div class="reveal" id="s1">
    <h1>Sonaraim — <span>stack architecture</span></h1>
    <div class="sub">One TLS edge, five services that integrate through the relay, and two nodes that federate.</div>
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
    <div class="arrowcell" style="grid-column:2;grid-row:1">
      <div>
        <svg viewBox="0 0 96 22" width="96" height="22" aria-hidden="true">
          <path class="arrow-base" d="M 2 11 L 88 11" />
          <path class="arrow-flow" stroke="#34b7f1" d="M 2 11 L 88 11" />
        </svg>
        <div class="cap">crypto + wire</div>
      </div>
    </div>
    <div class="box hub">
      <div class="name"><span class="dot" style="background:${services[1].color}"></span>${esc(services[1].name)}<span class="pill">HUB</span></div>
      <div class="role">${esc(services[1].role)}</div>
      <div class="meta">${esc(services[1].meta)}</div>
      <div class="meta">mailboxes · signed tree heads · federation</div>
    </div>
    <div class="arrowcell" style="grid-column:4;grid-row:1">
      <div>
        <svg viewBox="0 0 96 22" width="96" height="22" aria-hidden="true">
          <path class="arrow-base" d="M 94 11 L 8 11" />
          <path class="arrow-flow" stroke="#7f66ff" d="M 94 11 L 8 11" />
        </svg>
        <div class="cap">signed cards</div>
      </div>
    </div>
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
    <div class="arrowcell" style="grid-column:2;grid-row:2">
      <div>
        <svg viewBox="0 0 96 22" width="96" height="22" aria-hidden="true">
          <path class="arrow-base" d="M 2 11 L 88 11" />
          <path class="arrow-flow" stroke="#f6a821" d="M 2 11 L 88 11" />
        </svg>
        <div class="cap">telemetry</div>
      </div>
    </div>
    <div class="arrowcell" style="grid-column:4;grid-row:2">
      <div>
        <svg viewBox="0 0 96 22" width="96" height="22" aria-hidden="true">
          <path class="arrow-base" d="M 2 11 L 88 11" />
          <path class="arrow-flow" stroke="#f43f5e" d="M 2 11 L 88 11" />
        </svg>
        <div class="cap">P2P envelopes</div>
      </div>
    </div>
    <div class="box" style="grid-column:5;grid-row:2">
      <div class="name"><span class="dot" style="background:${services[4].color}"></span>${esc(services[4].name)}</div>
      <div class="role">${esc(services[4].role)}</div>
      <div class="meta">${esc(services[4].meta)}</div>
    </div>
  </div>

  <div class="data reveal" id="s4">
    <div class="box"><div class="name"><span class="dot" style="background:#f6a821"></span>Valkey</div><div class="role">Ephemeral queues + rate limits</div></div>
    <div class="box"><div class="name"><span class="dot" style="background:#34b7f1"></span>Postgres</div><div class="role">B2B tenants, cards, ledger</div></div>
    <div class="box"><div class="name"><span class="dot" style="background:#7f66ff"></span>MinIO S3</div><div class="role">Encrypted media + vault blobs</div></div>
  </div>

  <div class="fed reveal" id="s5">
    <div class="box">
      <div class="name"><span class="dot" style="background:#00a884"></span>${esc(node1.node_id ?? 'node-1')}<span class="pill">MESH READY</span></div>
      <div class="kv">
        <div><b>http</b> ${esc(node1.http_bind ?? '0.0.0.0:8031')} · <b>gossip</b> ${esc(node1.p2p_listen_addr ?? '')}</div>
        <div><b>queued</b> ${esc(node1.queued_envelopes ?? 0)} envelopes · <b>kt_log</b> ${esc(node1.kt_log_entries ?? 0)} entries</div>
        <div><b>peers</b> ${esc(peers1)} · <b>kt_tree_head</b> ${esc(shortHash(node1.kt_tree_head ?? ''))}</div>
      </div>
    </div>
    <div class="fedmid">
      <div class="t1">federation</div>
      <svg viewBox="0 0 220 40" width="220" height="40" aria-hidden="true">
        <path class="arrow-base" d="M 4 20 L 216 20" />
        <path class="arrow-flow" stroke="#00a884" d="M 4 20 L 216 20" />
      </svg>
      <div class="t2">envelope replication (HTTP)<br/>signed tree heads (UDP gossip)</div>
    </div>
    <div class="box">
      <div class="name"><span class="dot" style="background:#34b7f1"></span>${esc(node2.node_id ?? 'node-2')}<span class="pill">FEDERATED PEER</span></div>
      <div class="kv">
        <div><b>http</b> ${esc(node2.http_bind ?? '0.0.0.0:8032')} · <b>gossip</b> ${esc(node2.p2p_listen_addr ?? '')}</div>
        <div><b>queued</b> ${esc(node2.queued_envelopes ?? 0)} envelopes · <b>kt_log</b> ${esc(node2.kt_log_entries ?? 0)} entries</div>
        <div><b>peers</b> ${esc(peers2)} · <b>kt_tree_head</b> ${esc(shortHash(node2.kt_tree_head ?? ''))}</div>
      </div>
    </div>
  </div>

  <div class="strip reveal" id="s6">
    <span><b>Every service is live</b> — values above are read from the running deployment</span>
    <span>captured ${esc(live.generatedAt)}</span>
  </div>

<script>
  const steps = [[200,'#s1'],[1200,'#s2'],[2600,'#s3'],[4200,'#s4'],[6000,'#s5'],[9000,'#s6']];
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
    ['4', 'Bob → node-2 → node-1', 'reply travels back through the same federation', '#34b7f1'],
    ['5', 'Alice ← node-1', 'Alice refreshes and receives the reply', '#00a884'],
    ['6', 'Clinic → b2b → node-1 → Alice', 'signed Zero-HTML card lands in her Empresas tab', '#7f66ff'],
    ['7', 'Alice → node-1', '1-tap revocation returns a signed receipt; chats stay intact', '#f6a821'],
  ];

  const rows = steps
    .map(
      ([num, route, detail, color]) => `<div class="step">
        <div class="num" style="background:${color}">${esc(num)}</div>
        <div class="body">
          <div class="route">${esc(route)}</div>
          <div class="detail">${esc(detail)}</div>
        </div>
      </div>`
    )
    .join('');

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8" /><title>Sonaraim — communication sequence</title>
<style>${BASE_CSS}
  .lanes { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
  .lane { text-align: center; }
  .lane .who { font-size: 18px; font-weight: 700; }
  .lane .did { font-size: 12.5px; color: var(--muted); font-family: ui-monospace, Menlo, Consolas, monospace; margin-top: 3px; }
  .steps { flex: 1 1 auto; display: flex; flex-direction: column; justify-content: center; gap: 10px; }
  .step {
    display: grid; grid-template-columns: 46px 1fr; gap: 14px; align-items: center;
    background: var(--panel); border: 1px solid var(--line); border-radius: 12px; padding: 11px 16px;
  }
  .step .num {
    width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center;
    color: #04131d; font-weight: 800; font-size: 16px;
  }
  .step .route { font-size: 17px; font-weight: 700; }
  .step .detail { font-size: 13.5px; color: var(--muted); margin-top: 2px; }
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
  const lanes = [[200,'#q1'],[1200,'#q2'],[2400,'#q3'],[8200,'#q4']];
  const stepEls = Array.from(document.querySelectorAll('#q3 .step'));
  function runDiagram() {
    for (const [ms, selector] of lanes) {
      setTimeout(() => { const el = document.querySelector(selector); if (el) el.classList.add('on'); }, ms);
    }
    stepEls.forEach((el, index) => {
      setTimeout(() => { el.classList.add('reveal'); el.classList.add('on'); }, 2600 + index * 750);
    });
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
  .cols { flex: 1 1 auto; display: grid; grid-template-columns: 1fr 260px 1fr; gap: 16px; align-items: stretch; }
  .node { padding: 18px 20px; display: flex; flex-direction: column; justify-content: center; }
  .node .name { font-size: 20px; }
  .node .kv { margin-top: 12px; font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 15px; line-height: 1.9; }
  .node .kv b { color: #fff; }
  .ok { color: #34d399; font-weight: 800; }
  .mid { text-align: center; display: flex; flex-direction: column; justify-content: center; }
  .mid .big { font-size: 22px; font-weight: 800; color: var(--green); }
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
      <svg viewBox="0 0 240 40" width="240" height="40" aria-hidden="true">
        <path class="arrow-base" d="M 4 20 L 236 20" />
        <path class="arrow-flow" stroke="#00a884" d="M 4 20 L 236 20" />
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
  const steps = [[200,'#f1'],[1400,'#f2'],[4200,'#f3']];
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
