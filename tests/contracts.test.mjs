/**
 * Coordinator contract and documentation integrity test suite.
 * Run with: node --test tests/contracts.test.mjs
 */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadJsonFile, validateSonaraimCard } from "../src/validate_contracts.mjs";

const ROOT = path.resolve(import.meta.dirname ?? path.dirname(fileURLToPath(import.meta.url)), "..");

test("configs/schemas/sonaraim-card.schema.json is valid JSON Schema 2020-12", () => {
  const schema = loadJsonFile(path.join(ROOT, "configs/schemas/sonaraim-card.schema.json"));
  assert.equal(schema.$schema, "https://json-schema.org/draft/2020-12/schema");
  assert.ok(Array.isArray(schema.required));
  assert.deepEqual(schema.required, ["schema_version", "card_id", "title", "components"]);
});

test("samples/sample-order-card.json passes Sonaraim Card structural validation", () => {
  const card = loadJsonFile(path.join(ROOT, "samples/sample-order-card.json"));
  const result = validateSonaraimCard(card);
  assert.equal(result.valid, true, `Validation failed: ${result.errors.join(", ")}`);
});

test("validateSonaraimCard rejects invalid HTML/script injection component types", () => {
  const maliciousCard = {
    schema_version: "1.0",
    card_id: "card_9999",
    title: "Spoofed Card",
    components: [{ type: "RAW_HTML_IFRAME", id: "xss_1" }],
  };
  const result = validateSonaraimCard(maliciousCard);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes("RAW_HTML_IFRAME")));
});

test("docs/ARCHITECTURE.md contains zero inline mermaid blocks and docs/DIAGRAMS.md contains mermaid diagrams", () => {
  const archContent = fs.readFileSync(path.join(ROOT, "docs/ARCHITECTURE.md"), "utf8");
  const diagContent = fs.readFileSync(path.join(ROOT, "docs/DIAGRAMS.md"), "utf8");
  assert.equal(
    archContent.includes("```mermaid"),
    false,
    "ARCHITECTURE.md must not contain inline mermaid blocks"
  );
  assert.equal(
    diagContent.includes("```mermaid"),
    true,
    "DIAGRAMS.md must contain mermaid blocks"
  );
});

test("docs/DEPLOYMENT.md documents Anti-Destruction contract, DNS names, and surgical updates", () => {
  const deploymentPath = path.join(ROOT, "docs/DEPLOYMENT.md");
  assert.equal(fs.existsSync(deploymentPath), true, "docs/DEPLOYMENT.md must exist");
  const content = fs.readFileSync(deploymentPath, "utf8");
  for (const requiredToken of [
    "up -d --no-deps",
    "down -v",
    "sonaraim-node",
    "sonaraim-b2b",
    "sonaraim-admin",
    "sonaraim-app-web",
  ]) {
    assert.equal(
      content.includes(requiredToken),
      true,
      `docs/DEPLOYMENT.md must document "${requiredToken}"`
    );
  }
});

test("deploy/compose/docker-compose.yml parameterizes images, ports, and secrets without hardcodes", () => {
  const composeContent = fs.readFileSync(
    path.join(ROOT, "deploy/compose/docker-compose.yml"),
    "utf8"
  );
  assert.match(composeContent, /\$\{POSTGRES_PASSWORD\}/);
  assert.match(composeContent, /\$\{VALKEY_PASSWORD\}/);
  assert.match(composeContent, /\$\{S3_SECRET_ACCESS_KEY\}/);
  assert.match(composeContent, /\$\{B2B_KMS_MASTER_KEY\}/);
  assert.doesNotMatch(composeContent, /POSTGRES_PASSWORD:\s*["']?[A-Za-z0-9]{4,}["']?$/m);
});

test("samples/.env.example documents every compose variable (no missing defaults)", () => {
  const composeContent = fs.readFileSync(
    path.join(ROOT, "deploy/compose/docker-compose.yml"),
    "utf8"
  );
  const envContent = fs.readFileSync(path.join(ROOT, "samples/.env.example"), "utf8");
  const composeVars = new Set(
    [...composeContent.matchAll(/\$\{([A-Za-z_][A-Za-z0-9_]*)(?::-[^}]*)?\}/g)].map(
      (m) => m[1]
    )
  );
  const documentedVars = new Set(
    [...envContent.matchAll(/^([A-Za-z_][A-Za-z0-9_]*)=/gm)].map((m) => m[1])
  );
  const missing = [...composeVars].filter((v) => !documentedVars.has(v));
  assert.deepEqual(missing, [], `samples/.env.example is missing compose vars: ${missing.join(", ")}`);
});

test("deploy/compose/docker-compose.yml livekit service is optional under calls profile only", () => {
  const composeContent = fs.readFileSync(
    path.join(ROOT, "deploy/compose/docker-compose.yml"),
    "utf8"
  );
  assert.match(composeContent, /livekit:/);
  assert.match(composeContent, /profiles:\s*\["calls"\]/);
  assert.doesNotMatch(composeContent, /image:\s*livekit\/livekit-server:latest/);
  assert.match(composeContent, /\$\{LIVEKIT_IMAGE:-/);
  const envContent = fs.readFileSync(path.join(ROOT, "samples/.env.example"), "utf8");
  assert.match(envContent, /^LIVEKIT_KEYS=/m);
  assert.match(envContent, /^LIVEKIT_RTC_PORT=/m);
});

test("configs/nginx/sonaraim.conf.template and configs/prometheus/alerts.yml are parameterized", () => {
  const nginx = fs.readFileSync(path.join(ROOT, "configs/nginx/sonaraim.conf.template"), "utf8");
  assert.match(nginx, /\$\{APEX_HOST\}/);
  assert.match(nginx, /\$\{NODE_HOST\}/);
  assert.match(nginx, /\$\{B2B_HOST\}/);
  assert.match(nginx, /\$\{ADMIN_HOST\}/);
  assert.match(nginx, /\$\{CLIENT1_HOST\}/);
  assert.match(nginx, /\$\{CLIENT2_HOST\}/);
  assert.match(nginx, /\$\{NODE_HTTP_PORT\}/);
  assert.match(nginx, /\$\{B2B_HTTP_PORT\}/);
  assert.match(nginx, /\$\{ADMIN_HTTP_PORT\}/);
  assert.match(nginx, /\$\{APP_WEB_PORT\}/);
  assert.match(nginx, /limit_req_zone/);
  assert.match(nginx, /Strict-Transport-Security/);

  const alerts = fs.readFileSync(path.join(ROOT, "configs/prometheus/alerts.yml"), "utf8");
  assert.match(alerts, /SonaraimServiceDown/);
  assert.match(alerts, /sonaraim_admin_upstream_reachable/);
  assert.match(alerts, /sonaraim_node_relay_queued_total/);
});

test("deploy/scripts/backup-sonaraim.sh exists and passes syntax validation", async () => {
  const { execFileSync } = await import("node:child_process");
  const scriptPath = path.join(ROOT, "deploy/scripts/backup-sonaraim.sh");
  const content = fs.readFileSync(scriptPath, "utf8");
  assert.match(content, /pg_dump/);
  assert.match(content, /BGSAVE/);
  execFileSync("bash", ["-n", scriptPath]);
});

test("Kiroween submission contract (#25): /.kiro directory, KIRO_USAGE.md, and consolidated services are tracked", async () => {
  const { execFileSync } = await import("node:child_process");
  for (const requiredDir of [".kiro/specs", ".kiro/steering", ".kiro/hooks"]) {
    assert.equal(
      fs.existsSync(path.join(ROOT, requiredDir)),
      true,
      `${requiredDir} must exist at repository root`
    );
  }
  assert.throws(
    () => execFileSync("git", ["check-ignore", "-q", ".kiro/specs/01-protocol-crypto-wire/requirements.md"], { cwd: ROOT }),
    "/.kiro/ must not be ignored by .gitignore"
  );
  for (const serviceEntry of [
    "sonaraim-protocol/src/lib.rs",
    "sonaraim-node/src/main.rs",
    "sonaraim-b2b/src/main.rs",
    "sonaraim-admin/src/server.mjs",
    "sonaraim-app/src/server.mjs",
  ]) {
    assert.equal(fs.existsSync(path.join(ROOT, serviceEntry)), true, `${serviceEntry} must exist`);
    assert.throws(
      () => execFileSync("git", ["check-ignore", "-q", serviceEntry], { cwd: ROOT }),
      `${serviceEntry} must not be ignored by .gitignore`
    );
  }
  const kiroUsage = fs.readFileSync(path.join(ROOT, "KIRO_USAGE.md"), "utf8");
  for (const section of ["Specs", "Steering", "Hooks", "MCP", "Frankenstein"]) {
    assert.equal(kiroUsage.includes(section), true, `KIRO_USAGE.md must document ${section}`);
  }
  const submissionDoc = fs.readFileSync(path.join(ROOT, "docs/KIROWEEN_SUBMISSION.md"), "utf8");
  for (const host of [
    "https://sonaraim.apulab.info",
    "https://nodesonar.apulab.info",
    "https://b2bsonar.apulab.info",
    "https://adminsonar.apulab.info",
  ]) {
    assert.equal(submissionDoc.includes(host), true, `docs/KIROWEEN_SUBMISSION.md must reference ${host}`);
  }
});

test("both web clients are published by name on 443 (issue #34): no client listens on a port", () => {
  const template = fs.readFileSync(path.join(ROOT, "configs/nginx/sonaraim.conf.template"), "utf8");
  assert.match(template, /server_name \$\{CLIENT1_HOST\};/, "client 1 must have its own server_name");
  assert.match(template, /server_name \$\{CLIENT2_HOST\};/, "client 2 must have its own server_name");
  assert.ok(
    /server_name \$\{CLIENT2_HOST\};[\s\S]*?proxy_pass http:\/\/127\.0\.0\.1:\$\{APP2_WEB_PORT\};/.test(template),
    "client 2 must proxy to the app bound to the federated node"
  );
  assert.ok(
    !/listen \$\{[A-Z0-9_]*PORT\}/.test(template),
    "no server block may listen on a parameterized port: clients are reached by name only"
  );

  const env = fs.readFileSync(path.join(ROOT, "samples/.env.example"), "utf8");
  assert.match(env, /^CLIENT1_HOST=/m, "samples/.env.example must define CLIENT1_HOST");
  assert.match(env, /^CLIENT2_HOST=/m, "samples/.env.example must define CLIENT2_HOST");
  assert.ok(!/^APP2_TLS_PORT=/m.test(env), "the port-based second client variable must be gone");

  const hosts = fs.readFileSync(path.join(ROOT, "tests/e2e/hosts.mjs"), "utf8");
  assert.match(hosts, /app2:/, "the E2E hosts helper must expose the second client");
});
