# Spec 06 — Frankenstein Multi-Service Orchestration & Playwright E2E (`sonaraim`)

## 1. Overview

The root `sonaraim` repository binds the entire polyglot ecosystem together through JSON Schema 2020-12 contract validation, zero-hardcode Docker Compose orchestration, multi-domain Nginx TLS reverse proxying, Prometheus alerting, automated database/Valkey backups, and a versioned Playwright E2E suite running against the live deployment.

## 2. Requirements (EARS Format)

- **REQ-01 (Cross-Service Contract Validation)**: THE coordinator SHALL validate `configs/schemas/sonaraim-card.schema.json`, sample cards, anti-XSS rejection of `RAW_HTML_IFRAME`, compose variable parity with `samples/.env.example`, and `.kiro/` repository integrity (`tests/contracts.test.mjs`).
- **REQ-02 (Zero-Hardcode Compose & Multi-Domain TLS Proxy)**: `deploy/compose/docker-compose.yml` and `configs/nginx/sonaraim.conf.template` SHALL parameterize all ports, credentials, and image tags, terminating TLS for `sonaraim.apulab.info`, `nodesonar.apulab.info`, `b2bsonar.apulab.info`, and `adminsonar.apulab.info`.
- **REQ-03 (Versioned Multi-Viewport Playwright E2E Suite)**: `tests/e2e/` SHALL verify live `/health` and `/metrics` across all 4 public hosts, unauthenticated `401` Zero-Trust gates, 3-viewport (`375x800`, `768x1024`, `1920x1080`) responsive rendering, authenticated Card Studio submission, and public Instant Web Clip execution.
