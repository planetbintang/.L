#!/usr/bin/env bash
# PLANETBINTANG RAG one-command bootstrap for Debian 13.
# Run as root: bash setup-debian13.sh
set -Eeuo pipefail

REPO_URL="https://github.com/planetbintang/.L.git"
BRANCH="io"
INSTALL_ROOT="/opt/planetbintang"
APP_DIR="$INSTALL_ROOT/.L"
RAG_DIR="$APP_DIR/rag"

fail() { echo "ERROR: $*" >&2; exit 1; }
[[ "$(id -u)" -eq 0 ]] || fail "Jalankan sebagai root: sudo bash setup-debian13.sh"
[[ -r /etc/os-release ]] || fail "Tidak dapat membaca /etc/os-release"
. /etc/os-release
[[ "${ID:-}" == "debian" ]] || fail "Script ini khusus Debian. OS terdeteksi: ${PRETTY_NAME:-unknown}"
[[ "${VERSION_ID:-}" == "13" ]] || echo "PERINGATAN: target Debian 13; OS terdeteksi ${PRETTY_NAME:-unknown}."

echo "=== PLANETBINTANG RAG automatic setup ==="
read -r -p "Hostname publik untuk HTTPS (contoh rag.example.com): " DOMAIN
[[ "$DOMAIN" =~ ^[A-Za-z0-9.-]+\.[A-Za-z]{2,}$ ]] || fail "Hostname tidak valid."
echo "Pastikan DNS A/AAAA hostname sudah mengarah ke IP VPS dan port TCP 80/443 terbuka."

read -r -p "Aktifkan OpenAI API sekarang? [y/N]: " USE_OPENAI
LLM_KEY=""
LLM_MODEL=""
if [[ "$USE_OPENAI" =~ ^[Yy]$ ]]; then
  read -r -s -p "OpenAI Platform API key (input tersembunyi, tidak disimpan di Git): " LLM_KEY
  echo
  [[ -n "$LLM_KEY" ]] || fail "API key kosong."
  read -r -p "Model API ID yang tersedia di project OpenAI: " LLM_MODEL
  [[ -n "$LLM_MODEL" ]] || fail "Model ID wajib diisi."
fi

export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get install -y ca-certificates curl gnupg git openssl python3

# Install Docker Engine from Docker's signed Debian repository.
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/debian/gpg -o /etc/apt/keyrings/docker.asc
chmod a+r /etc/apt/keyrings/docker.asc
ARCH="$(dpkg --print-architecture)"
CODENAME="${VERSION_CODENAME:-trixie}"
printf "Types: deb\nURIs: https://download.docker.com/linux/debian\nSuites: %s\nComponents: stable\nArchitectures: %s\nSigned-By: /etc/apt/keyrings/docker.asc\n" "$CODENAME" "$ARCH" > /etc/apt/sources.list.d/docker.sources
apt-get update
apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
systemctl enable --now docker

# Install Caddy from its official signed repository for automatic HTTPS.
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' -o /etc/apt/sources.list.d/caddy-stable.list
apt-get update
apt-get install -y caddy

mkdir -p "$INSTALL_ROOT"
if [[ -d "$APP_DIR/.git" ]]; then
  git -C "$APP_DIR" fetch origin "$BRANCH"
  git -C "$APP_DIR" checkout "$BRANCH"
  git -C "$APP_DIR" pull --ff-only origin "$BRANCH"
else
  [[ ! -e "$APP_DIR" ]] || fail "$APP_DIR sudah ada tetapi bukan checkout Git; pindahkan/backup secara manual agar tidak menimpa data."
  git clone --branch "$BRANCH" --single-branch "$REPO_URL" "$APP_DIR"
fi

[[ -f "$RAG_DIR/docker-compose.yml" && -f "$RAG_DIR/install.sh" ]] || fail "Berkas RAG tidak ditemukan pada branch $BRANCH."
cd "$RAG_DIR"
bash ./install.sh

# Update only the requested LLM settings in .env without echoing secrets.
if [[ -n "$LLM_KEY" ]]; then
  export PB_LLM_KEY="$LLM_KEY" PB_LLM_MODEL="$LLM_MODEL"
  python3 - <<'PY'
import os
from pathlib import Path
p = Path(".env")
lines = p.read_text().splitlines()
updates = {
    "LLM_BASE_URL": "https://api.openai.com/v1",
    "LLM_API_KEY": os.environ["PB_LLM_KEY"],
    "LLM_MODEL": os.environ["PB_LLM_MODEL"],
}
seen = set()
out = []
for line in lines:
    key = line.split("=", 1)[0] if "=" in line else ""
    if key in updates:
        out.append(f"{key}={updates[key]}")
        seen.add(key)
    else:
        out.append(line)
for key, value in updates.items():
    if key not in seen:
        out.append(f"{key}={value}")
p.write_text("\n".join(out) + "\n")
p.chmod(0o600)
PY
  unset PB_LLM_KEY PB_LLM_MODEL LLM_KEY LLM_MODEL
  docker compose up -d --force-recreate rag-api
fi

# Caddy terminates TLS; the API and database remain private/local.
cat > /etc/caddy/Caddyfile <<EOF
$DOMAIN {
    encode zstd gzip
    reverse_proxy 127.0.0.1:8088
}
EOF
caddy validate --config /etc/caddy/Caddyfile
systemctl enable --now caddy
systemctl reload caddy

echo "Menunggu health check RAG..."
for attempt in $(seq 1 30); do
  if curl -fsS http://127.0.0.1:8088/health >/dev/null; then break; fi
  sleep 2
done
curl -fsS http://127.0.0.1:8088/health || fail "RAG belum sehat. Periksa: cd $RAG_DIR && docker compose logs --tail=100 rag-api"

echo
echo "=== SETUP SELESAI ==="
echo "RAG HTTPS: https://$DOMAIN"
echo "Health: https://$DOMAIN/health"
echo "OpenAPI: https://$DOMAIN/openapi.json"
echo "API key RAG disimpan di $RAG_DIR/.env (mode file 600)."
echo "Untuk melihat API key secara lokal di VPS: grep '^RAG_API_KEY=' $RAG_DIR/.env"
echo "Log: cd $RAG_DIR && docker compose logs -f rag-api"
echo "Database tidak diekspos ke internet; API internal bind ke 127.0.0.1."
echo "Jika HTTPS belum aktif, cek DNS hostname dan akses port TCP 80/443."
