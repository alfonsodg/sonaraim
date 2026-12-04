#!/usr/bin/env bash
# Publishes both web clients by name and removes the port-based second-client listener.
#
# Preconditions (the script fails closed without them):
#   - CLIENT1_HOST and CLIENT2_HOST resolve publicly to this host (A records, DNS only).
#   - The stack is running and /var/www/certbot is served by the port-80 Nginx block.
#
# What it does:
#   1. Verifies DNS for both client names.
#   2. Expands the single Let's Encrypt certificate to cover every public name.
#   3. Renders configs/nginx/sonaraim.conf.template into /etc/nginx/sites-available/sonaraim.conf.
#   4. Reloads Nginx and closes the old 8443/tcp firewall rule.
#   5. Verifies /health on both client names.
#
# Run from the deployment root on the host:
#   bash deploy/scripts/enable-named-clients.sh
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/../.." && pwd)"
ENV_FILE="${SONARAIM_ENV_FILE:-${ROOT_DIR}/.env}"
TEMPLATE="${ROOT_DIR}/configs/nginx/sonaraim.conf.template"
TARGET="${NGINX_TARGET:-/etc/nginx/sites-available/sonaraim.conf}"
WEBROOT="${CERTBOT_WEBROOT:-/var/www/certbot}"

if [[ -f "${ENV_FILE}" ]]; then
  set -a
  # shellcheck disable=SC1090
  source "${ENV_FILE}"
  set +a
fi

: "${APEX_HOST:?APEX_HOST is required (e.g. sonaraim.apulab.info)}"
: "${NODE_HOST:?NODE_HOST is required (e.g. nodesonar.apulab.info)}"
: "${B2B_HOST:?B2B_HOST is required (e.g. b2bsonar.apulab.info)}"
: "${ADMIN_HOST:?ADMIN_HOST is required (e.g. adminsonar.apulab.info)}"
: "${CLIENT1_HOST:?CLIENT1_HOST is required (e.g. alice.sonaraim.apulab.info)}"
: "${CLIENT2_HOST:?CLIENT2_HOST is required (e.g. bob.sonaraim.apulab.info)}"

echo "== 1. DNS"
for host in "${CLIENT1_HOST}" "${CLIENT2_HOST}"; do
  if ! resolved="$(getent hosts "${host}" | awk '{print $1}' | head -n 1)" || [[ -z "${resolved}" ]]; then
    echo "ERROR: ${host} does not resolve. Create its A record (DNS only) and retry." >&2
    exit 1
  fi
  echo "   ${host} -> ${resolved}"
done

echo "== 2. certificate"
sudo -n certbot certonly --webroot -w "${WEBROOT}" \
  --cert-name "${APEX_HOST}" --expand --non-interactive --keep-until-expiring \
  -d "${APEX_HOST}" -d "${NODE_HOST}" -d "${B2B_HOST}" -d "${ADMIN_HOST}" \
  -d "${CLIENT1_HOST}" -d "${CLIENT2_HOST}"

echo "== 3. nginx"
backup="${TARGET}.bak-$(date +%Y%m%d%H%M%S)"
sudo -n cp "${TARGET}" "${backup}"
echo "   backup: ${backup}"
# shellcheck disable=SC2016 # the variable list must stay literal for envsubst
envsubst '${APEX_HOST} ${NODE_HOST} ${B2B_HOST} ${ADMIN_HOST} ${CLIENT1_HOST} ${CLIENT2_HOST} ${NODE_HTTP_PORT} ${B2B_HTTP_PORT} ${ADMIN_HTTP_PORT} ${APP_WEB_PORT} ${APP2_WEB_PORT}' \
  < "${TEMPLATE}" | sudo -n tee "${TARGET}" >/dev/null
sudo -n nginx -t
sudo -n systemctl reload nginx

echo "== 4. firewall"
sudo -n ufw delete allow 8443/tcp >/dev/null 2>&1 || echo "   (8443/tcp rule was not present)"

echo "== 5. verification"
for url in "https://${APEX_HOST}/health" "https://${CLIENT1_HOST}/health" "https://${CLIENT2_HOST}/health" \
  "https://${NODE_HOST}/health" "https://${B2B_HOST}/health" "https://${ADMIN_HOST}/health"; do
  code="$(curl -s -o /dev/null -w '%{http_code}' "${url}")"
  echo "   ${url} -> ${code}"
  if [[ "${code}" != "200" ]]; then
    echo "ERROR: ${url} did not answer 200. Roll back with: sudo cp ${backup} ${TARGET} && sudo systemctl reload nginx" >&2
    exit 1
  fi
done

echo "OK: both clients are published by name; no client is reached through a port."
