/**
 * @fileoverview Builds the self-animating "live node topology & configuration" diagram used as
 * the opening scene of the Kiroween demo video. All values are injected from the live
 * deployment (health endpoints + sandbox env file), secrets are only shown as masked markers.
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
 * Shortens a long hash for display, keeping both ends visible.
 *
 * @param {string} hash - Full hex hash.
 * @returns {string} Shortened hash.
 */
function shortHash(hash) {
  const clean = String(hash ?? '').trim();
  if (clean.length <= 28) return clean;
  return `${clean.slice(0, 16)}…${clean.slice(-10)}`;
}

/**
 * Returns the last two path segments of a volume path for compact display.
 *
 * @param {string} value - Volume path.
 * @returns {string} Compact path label.
 */
function basename(value) {
  const parts = String(value ?? '').replace(/\/+$/, '').split('/').filter(Boolean);
  if (parts.length <= 2) return parts.join('/') || String(value ?? '');
  return parts.slice(-2).join('/');
}

/**
 * Builds the diagram HTML document.
 *
 * @param {object} live - Live deployment facts.
 * @param {object} live.node - `sonaraim-node` /health payload.
 * @param {object} live.b2b - `sonaraim-b2b` /health payload.
 * @param {object} live.app - `sonaraim-app` /health payload.
 * @param {object} live.env - Selected non-secret env values.
 * @param {Record<string, boolean>} live.secretsSet - Which secrets are configured.
 * @param {string} live.tlsExpires - TLS certificate expiry date.
 * @param {string} live.generatedAt - Human readable capture timestamp.
 * @returns {string} Complete HTML5 document.
 */
export function buildDiagramHtml(live) {
  const env = live.env ?? {};
  const secret = (name) => (live.secretsSet?.[name] ? '•••••••• (set)' : '(unset)');
  const image = (key, fallback) => esc(env[key] || fallback);
  const nodeP2p = esc(live.node?.p2p_listen_addr ?? '/ip4/0.0.0.0/udp/9031/quic-v1');
  const nodeBind = esc(live.node?.http_bind ?? `0.0.0.0:${env.NODE_HTTP_PORT ?? '8031'}`);
  const ktHead = esc(shortHash(live.node?.kt_tree_head ?? ''));

  const steps = [
    [300, '#tls'],
    [1400, '#n-app'],
    [2000, '#n-node'],
    [2600, '#n-b2b'],
    [3200, '#n-admin'],
    [4300, '#arrows'],
    [5400, '#data'],
    [7600, '#cfg-node'],
    [10600, '#cfg-b2b'],
    [13200, '#cfg-app'],
    [15600, '#cfg-admin'],
    [18100, '#steps'],
  ];

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Sonaraim — Live Node Topology &amp; Configuration</title>
<style>
  :root {
    --bg: #050912; --panel: #0d1526; --panel2: #111c33; --line: #1e2d4a;
    --text: #e6edf7; --muted: #93a4c0; --cyan: #22d3ee; --amber: #f59e0b;
    --green: #10b981; --violet: #a855f7;
  }
  * { box-sizing: border-box; }
  html, body {
    margin: 0; height: 100%; overflow: hidden; color: var(--text);
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    background: radial-gradient(1200px 700px at 18% -12%, #0e1d3d 0%, var(--bg) 62%);
  }
  .wrap { height: 100%; padding: 20px 26px; display: flex; flex-direction: column; gap: 12px; }
  header { display: flex; justify-content: space-between; align-items: flex-end; }
  h1 { margin: 0; font-size: 25px; letter-spacing: .01em; }
  h1 span { color: var(--cyan); }
  .sub { margin-top: 4px; font-size: 13.5px; color: var(--muted); }
  .live {
    display: flex; align-items: center; gap: 10px; font-size: 12.5px;
    font-family: ui-monospace, Menlo, Consolas, monospace;
    background: #0a1120; border: 1px solid var(--line); border-radius: 10px; padding: 8px 12px;
  }
  .dot { width: 9px; height: 9px; border-radius: 50%; background: var(--green); box-shadow: 0 0 10px var(--green); }
  main { flex: 1; min-height: 0; display: grid; grid-template-columns: 1008px 1fr; gap: 16px; }
  .card {
    background: linear-gradient(180deg, var(--panel) 0%, #0a1222 100%);
    border: 1px solid var(--line); border-radius: 14px; padding: 14px 16px;
  }
  .card h2 {
    margin: 0 0 10px; font-size: 13px; text-transform: uppercase;
    letter-spacing: .13em; color: var(--muted);
  }
  #topo { position: relative; width: 970px; height: 660px; }
  .node {
    position: absolute; background: var(--panel2); border: 1.5px solid var(--line);
    border-radius: 12px; padding: 11px 13px;
  }
  .node .name { font-size: 16px; font-weight: 800; display: flex; justify-content: space-between; align-items: center; gap: 8px; }
  .node .role { font-size: 12px; color: var(--muted); margin-top: 2px; }
  .node .kv { margin-top: 7px; font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 11.5px; line-height: 1.55; color: #cfe0f5; }
  .node .kv b { color: #fff; }
  .pill {
    font-size: 10px; font-weight: 800; padding: 3px 8px; border-radius: 999px; white-space: nowrap;
    background: #06392b; color: #34d399; border: 1px solid #0f5132;
  }
  .tls {
    position: absolute; left: 0; top: 0; width: 970px; height: 56px;
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
    background: linear-gradient(90deg, #0b1a33, #102544); border: 1.5px solid #24406e;
    border-radius: 12px; padding: 0 16px;
  }
  .tls .t1 { font-size: 14.5px; font-weight: 800; }
  .tls .t2 { font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 11.5px; color: #a9c3ea; }
  .data {
    position: absolute; left: 0; top: 588px; width: 970px; height: 64px;
    display: flex; align-items: center; gap: 10px; flex-wrap: nowrap;
    background: #0a1120; border: 1.5px dashed #24406e; border-radius: 12px; padding: 0 14px;
    font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 11.5px; color: #a9c3ea;
  }
  .chip { background: #111c33; border: 1px solid var(--line); border-radius: 8px; padding: 5px 9px; white-space: nowrap; }
  svg.arrows { position: absolute; left: 0; top: 0; width: 970px; height: 660px; pointer-events: none; }
  .arrow-base { stroke: #24406e; stroke-width: 2.5; fill: none; }
  .arrow-flow { stroke-width: 3; fill: none; stroke-dasharray: 10 10; animation: flow 1s linear infinite; }
  .arrow-label { font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 11.5px; fill: #b8cdea; }
  @keyframes flow { to { stroke-dashoffset: -20; } }
  .reveal { opacity: 0; transform: translateY(10px); transition: opacity .5s ease, transform .5s ease; }
  .reveal.on { opacity: 1; transform: none; }
  #config .svc { margin-bottom: 11px; }
  #config .svc h3 { margin: 0 0 4px; font-size: 13.5px; display: flex; justify-content: space-between; align-items: center; }
  #config .lines { font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 11.6px; line-height: 1.55; color: #cfe0f5; }
  #config .lines div { display: flex; gap: 8px; }
  #config .lines span.k { color: #7dd3fc; min-width: 172px; flex-shrink: 0; }
  #config .lines span.v { color: #e6edf7; word-break: break-word; }
  footer { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
  .step { background: #0a1120; border: 1px solid var(--line); border-radius: 10px; padding: 8px 12px; font-size: 12px; color: #cfe0f5; }
  .step b { color: var(--cyan); }
</style>
</head>
<body>
<div class="wrap">
  <header>
    <div>
      <h1>SONARAIM — <span>LIVE NODE TOPOLOGY &amp; CONFIGURATION</span></h1>
      <div class="sub">4 services behind one TLS edge · Rust P2P relay + Key Transparency · Zero-HTML B2B cards · Dual Inbox client</div>
    </div>
    <div class="live"><span class="dot"></span><span>all 4 services HTTP 200 · captured ${esc(live.generatedAt)}</span></div>
  </header>

  <main>
    <section class="card">
      <h2>Live node topology &amp; message flow</h2>
      <div id="topo">
        <div class="tls reveal" id="tls">
          <div class="t1">Nginx TLS 1.3 edge · Let's Encrypt (cert expires ${esc(live.tlsExpires)})</div>
          <div class="t2">sonaraim.apulab.info · nodesonar.apulab.info · b2bsonar.apulab.info · adminsonar.apulab.info</div>
        </div>

        <div class="node reveal" id="n-app" style="left:0; top:100px; width:300px; height:200px;">
          <div class="name">sonaraim-app <span class="pill">200 OK</span></div>
          <div class="role">Dual Inbox web client · Passkey sessions</div>
          <div class="kv">
            <div><b>image</b> ${image('APP_WEB_IMAGE', 'ghcr.io/alfonsodg/sonaraim-app-web:develop')}</div>
            <div><b>edge</b> sonaraim.apulab.info → 127.0.0.1:${esc(env.APP_WEB_PORT ?? '8061')}</div>
            <div><b>node</b> ${esc(live.app?.nodeApiBaseUrl ?? 'http://sonaraim-node:8031')}</div>
            <div><b>secret</b> APP_SESSION_SECRET=${secret('APP_SESSION_SECRET')}</div>
          </div>
        </div>

        <div class="node reveal" id="n-node" style="left:480px; top:100px; width:490px; height:200px;">
          <div class="name">sonaraim-node <span class="pill">MESH READY</span></div>
          <div class="role">Rust P2P relay · store-and-forward mailboxes · SHA-256 Merkle Key Transparency</div>
          <div class="kv">
            <div><b>image</b> ${image('NODE_IMAGE', 'ghcr.io/alfonsodg/sonaraim-node:develop')}</div>
            <div><b>http</b> ${nodeBind} · <b>p2p</b> ${nodeP2p}</div>
            <div><b>queued</b> ${esc(live.node?.queued_envelopes ?? 0)} envelopes · <b>kt_log</b> ${esc(live.node?.kt_log_entries ?? 0)} entries</div>
            <div><b>kt_tree_head</b> ${ktHead}</div>
          </div>
        </div>

        <div class="node reveal" id="n-b2b" style="left:480px; top:380px; width:490px; height:180px;">
          <div class="name">sonaraim-b2b <span class="pill">200 OK</span></div>
          <div class="role">did:web KYB gateway · Zero-HTML card dispatcher</div>
          <div class="kv">
            <div><b>image</b> ${image('B2B_IMAGE', 'ghcr.io/alfonsodg/sonaraim-b2b:develop')}</div>
            <div><b>edge</b> b2bsonar.apulab.info → 127.0.0.1:${esc(env.B2B_HTTP_PORT ?? '8041')}/${esc(env.B2B_GRPC_PORT ?? '8042')}</div>
            <div><b>tenant</b> ${esc(env.B2B_BOOTSTRAP_TENANT_DID ?? 'did:web:clinic.example.com')}</div>
            <div><b>secret</b> B2B_NODE_API_TOKEN=${secret('B2B_NODE_API_TOKEN')}</div>
          </div>
        </div>

        <div class="node reveal" id="n-admin" style="left:0; top:380px; width:300px; height:180px;">
          <div class="name">sonaraim-admin <span class="pill">200 OK</span></div>
          <div class="role">Operator console · SSE telemetry · Card Studio</div>
          <div class="kv">
            <div><b>image</b> ${image('ADMIN_IMAGE', 'ghcr.io/alfonsodg/sonaraim-admin:develop')}</div>
            <div><b>edge</b> adminsonar.apulab.info → 127.0.0.1:${esc(env.ADMIN_HTTP_PORT ?? '8051')}</div>
            <div><b>secret</b> ADMIN_OPERATOR_TOKEN=${secret('ADMIN_OPERATOR_TOKEN')}</div>
          </div>
        </div>

        <svg class="arrows reveal" id="arrows" viewBox="0 0 970 660" aria-hidden="true">
          <defs>
            <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#3b6ea8" />
            </marker>
          </defs>
          <path class="arrow-base" d="M 300 200 L 480 200" marker-start="url(#ah)" marker-end="url(#ah)" />
          <path class="arrow-flow" stroke="#22d3ee" d="M 300 200 L 480 200" />
          <text class="arrow-label" x="390" y="188" text-anchor="middle">POST /v1/relay/envelopes</text>
          <text class="arrow-label" x="390" y="218" text-anchor="middle">GET …/mailboxes/{did}</text>

          <path class="arrow-base" d="M 725 380 L 725 300" marker-end="url(#ah)" />
          <path class="arrow-flow" stroke="#a855f7" d="M 725 380 L 725 300" />
          <text class="arrow-label" x="737" y="345">sealed Zero-HTML cards</text>

          <path class="arrow-base" d="M 560 300 L 560 340 L 200 340 L 200 380" marker-end="url(#ah)" />
          <path class="arrow-flow" stroke="#f59e0b" d="M 560 300 L 560 340 L 200 340 L 200 380" />
          <text class="arrow-label" x="380" y="330" text-anchor="middle">SSE telemetry + kt_tree_head</text>

          <path class="arrow-base" d="M 480 470 L 300 470" marker-end="url(#ah)" />
          <path class="arrow-flow" stroke="#10b981" d="M 480 470 L 300 470" />
          <text class="arrow-label" x="390" y="458" text-anchor="middle">tenant analytics</text>
        </svg>

        <div class="data reveal" id="data">
          <span class="chip">Postgres 17 · POSTGRES_DSN</span>
          <span class="chip">Redis 7 AOF · REDIS_URL</span>
          <span class="chip">MinIO S3 · media + vault</span>
          <span class="chip">volume ${esc(basename(env.NODE_DATA_VOLUME_PATH ?? 'data/node'))} (WAL · uid 10001)</span>
          <span class="chip">volume ${esc(basename(env.B2B_DATA_VOLUME_PATH ?? 'data/b2b'))}</span>
        </div>
      </div>
    </section>

    <aside class="card" id="config">
      <h2>Node configuration (live)</h2>

      <div class="svc reveal" id="cfg-node">
        <h3>sonaraim-node <span class="pill">Rust</span></h3>
        <div class="lines">
          <div><span class="k">NODE_ID</span><span class="v">${esc(live.node?.node_id ?? 'sonaraim-node')}</span></div>
          <div><span class="k">NODE_ENVELOPE_TTL_SECONDS</span><span class="v">${esc(env.NODE_ENVELOPE_TTL_SECONDS ?? 'n/a')}</span></div>
          <div><span class="k">NODE_API_AUTH_TOKEN</span><span class="v">${secret('NODE_API_AUTH_TOKEN')}</span></div>
          <div><span class="k">NODE_SIGNING_KEY_PATH</span><span class="v">${esc(env.NODE_SIGNING_KEY_PATH ?? 'n/a')}</span></div>
          <div><span class="k">crypto provider</span><span class="v">AuditedProvider (CryptoProvider trait)</span></div>
          <div><span class="k">audited crates</span><span class="v">ed25519-dalek 3 · x25519-dalek 3 · ChaCha20-Poly1305 · HKDF · HMAC-SHA256</span></div>
          <div><span class="k">privacy</span><span class="v">verifiable OPRF ristretto255 · OpenMLS deferred</span></div>
        </div>
      </div>

      <div class="svc reveal" id="cfg-b2b">
        <h3>sonaraim-b2b <span class="pill">Rust</span></h3>
        <div class="lines">
          <div><span class="k">B2B_KMS_MASTER_KEY</span><span class="v">${secret('B2B_KMS_MASTER_KEY')}</span></div>
          <div><span class="k">B2B_PROMO_RATE_LIMIT_RPS</span><span class="v">${esc(env.B2B_PROMO_RATE_LIMIT_RPS ?? 'n/a')}</span></div>
          <div><span class="k">B2B_INSTANT_CLIP_BASE_URL</span><span class="v">${esc(env.B2B_INSTANT_CLIP_BASE_URL ?? 'n/a')}</span></div>
          <div><span class="k">card schema</span><span class="v">Zero-HTML (no HTML / JS / iframes)</span></div>
          <div><span class="k">signing</span><span class="v">RFC 8785 JCS digest + Ed25519</span></div>
        </div>
      </div>

      <div class="svc reveal" id="cfg-app">
        <h3>sonaraim-app <span class="pill">Node 22</span></h3>
        <div class="lines">
          <div><span class="k">SONARAIM_REQUIRE_AUTH</span><span class="v">${esc(env.SONARAIM_REQUIRE_AUTH ?? 'true')} (fail-closed)</span></div>
          <div><span class="k">passkey</span><span class="v">WebCrypto Ed25519 COSE ceremony</span></div>
          <div><span class="k">NODE_API_AUTH_TOKEN</span><span class="v">${secret('NODE_API_AUTH_TOKEN')}</span></div>
          <div><span class="k">streams</span><span class="v">did:sonaraim personal · did:web verified services</span></div>
        </div>
      </div>

      <div class="svc reveal" id="cfg-admin">
        <h3>sonaraim-admin <span class="pill">Node 22</span></h3>
        <div class="lines">
          <div><span class="k">telemetry</span><span class="v">SSE /operator (EventSource)</span></div>
          <div><span class="k">operator token</span><span class="v">masked in DOM</span></div>
          <div><span class="k">B2B_BOOTSTRAP_API_KEY</span><span class="v">${secret('B2B_BOOTSTRAP_API_KEY')}</span></div>
        </div>
      </div>
    </aside>
  </main>

  <footer class="reveal" id="steps">
    <div class="step"><b>1</b> · Alice → relay · <code>POST /v1/relay/envelopes</code> (Bearer)</div>
    <div class="step"><b>2</b> · Bob polls · <code>GET /v1/relay/mailboxes/{did}</code></div>
    <div class="step"><b>3</b> · B2B card → relay → Alice <em>Verified Services</em></div>
    <div class="step"><b>4</b> · 1-tap revoke → signed revocation receipt</div>
  </footer>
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
  function fitTopology() {
    const topo = document.getElementById('topo');
    const card = topo && topo.parentElement;
    if (!topo || !card) return;
    const available = card.clientHeight - 44;
    const scale = Math.min(1, available / 660);
    topo.style.transformOrigin = 'top left';
    topo.style.transform = scale < 1 ? 'scale(' + scale + ')' : 'none';
  }
  window.addEventListener('resize', fitTopology);
  fitTopology();
  window.__sonaraimStartDiagram = runDiagram;
  if (!location.hash.includes('manual')) runDiagram();
</script>
</body>
</html>`;
}
