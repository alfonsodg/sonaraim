#!/usr/bin/env bash
# Registers the two Sonaraim relay nodes as peers of each other (issue #29).
# The peer mesh is in-memory, so this must run again after any node restart.
set -euo pipefail

COMPOSE_FILE="${COMPOSE_FILE:-deploy/compose/docker-compose.yml}"
ENV_FILE="${ENV_FILE:-.env}"

set -a
# shellcheck disable=SC1090
. "${ENV_FILE}"
set +a

NODE1_RPC="${NODE1_RPC:-http://127.0.0.1:${NODE_HTTP_PORT}}"
NODE2_RPC="${NODE2_RPC:-http://127.0.0.1:${NODE2_HTTP_PORT}}"
NODE1_ID="${NODE_ID:?NODE_ID must be set in the env file}"
NODE2_ID="${NODE2_ID:?NODE2_ID must be set in the env file}"
NODE1_MULTIADDR="${NODE_P2P_LISTEN_ADDR}"
NODE2_MULTIADDR="${NODE2_P2P_LISTEN_ADDR}"
TOKEN="${NODE_API_AUTH_TOKEN}"

register() {
  local target="$1" peer_id="$2" rpc_url="$3" multiaddr="$4"
  curl -fsS -X POST "${target}/v1/p2p/peers" \
    -H "Authorization: Bearer ${TOKEN}" \
    -H 'Content-Type: application/json' \
    -d "{\"peer_id\":\"${peer_id}\",\"rpc_url\":\"${rpc_url}\",\"multiaddr\":\"${multiaddr}\",\"auth_token\":\"${TOKEN}\"}" \
    && echo " <- ${peer_id} registered on ${target}"
}

register "${NODE1_RPC}" "${NODE2_ID}" "http://sonaraim-node-2:${NODE2_HTTP_PORT}" "${NODE2_MULTIADDR}"
register "${NODE2_RPC}" "${NODE1_ID}" "http://sonaraim-node:${NODE_HTTP_PORT}" "${NODE1_MULTIADDR}"

echo "[federation] node-1 peers:"
curl -fsS "${NODE1_RPC}/v1/p2p/peers"; echo
echo "[federation] node-2 peers:"
curl -fsS "${NODE2_RPC}/v1/p2p/peers"; echo
