#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
if ! command -v docker >/dev/null 2>&1; then
  echo "Docker belum terpasang. Pasang Docker Engine dan plugin Compose pada Debian 13 terlebih dahulu."
  exit 1
fi
if ! docker compose version >/dev/null 2>&1; then
  echo "Docker Compose plugin tidak ditemukan."
  exit 1
fi
if [ ! -f .env ]; then
  cp .env.example .env
fi
if grep -q 'CHANGE_TO_A_LONG_RANDOM_PASSWORD' .env; then
  DB_SECRET="$(openssl rand -hex 32)"
  sed -i "s/CHANGE_TO_A_LONG_RANDOM_PASSWORD/$DB_SECRET/" .env
fi
if grep -q 'CHANGE_TO_A_LONG_RANDOM_API_KEY' .env; then
  API_SECRET="$(openssl rand -hex 32)"
  sed -i "s/CHANGE_TO_A_LONG_RANDOM_API_KEY/$API_SECRET/" .env
fi
if grep -Eq 'CHANGE_TO_A_LONG_RANDOM_(PASSWORD|API_KEY)' .env; then
  echo "Secret placeholder masih ada. Periksa file .env."
  exit 1
fi
mkdir -p data
docker compose up -d --build
echo
echo "PLANETBINTANG RAG container dimulai."
echo "API lokal: http://127.0.0.1:8088/health"
echo "API key tersimpan di file .env — jangan bagikan atau commit file ini."
echo "Log: docker compose logs -f rag-api"
