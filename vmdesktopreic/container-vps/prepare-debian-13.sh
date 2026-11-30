#!/usr/bin/env bash
# PLANETBINTANG host preparation for Debian 13 (trixie).
# Safe by default: --check is read-only; --apply installs base prerequisites.
set -Eeuo pipefail

MODE="${1:---check}"
if [[ "$MODE" != "--check" && "$MODE" != "--apply" ]]; then
  echo "Usage: $0 [--check|--apply]" >&2
  exit 2
fi
if [[ $EUID -ne 0 ]]; then
  echo "Run with sudo: sudo $0 $MODE" >&2
  exit 1
fi
if [[ ! -r /etc/os-release ]]; then
  echo "Cannot identify operating system (/etc/os-release missing)." >&2
  exit 1
fi
. /etc/os-release
if [[ "${ID:-}" != "debian" || "${VERSION_ID:-}" != "13" ]]; then
  echo "STOP: this script is scoped to Debian 13 (trixie); detected ${PRETTY_NAME:-unknown}." >&2
  exit 1
fi

echo "PLANETBINTANG host preparation — ${PRETTY_NAME}"
printf 'Kernel: '; uname -r
printf 'Architecture: '; dpkg --print-architecture
printf 'Memory: '; awk '/MemTotal/ {printf "%.1f GiB\n", $2/1048576}' /proc/meminfo
printf 'Root filesystem: '; df -hP / | awk 'NR==2 {print $4 " available"}'
echo "Network interfaces:"
ip -brief address 2>/dev/null || true
echo
echo "The script does not alter SSH configuration or firewall rules."

if [[ "$MODE" == "--check" ]]; then
  cat <<'EOF'

CHECK ONLY: no packages, users, services, firewall rules, or files changed.
Review resources, networking, backups, and console/recovery access first.
Run with --apply only on the intended Debian 13 host.
EOF
  exit 0
fi

export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get install -y --no-install-recommends \
  ca-certificates curl jq openssl \
  podman uidmap slirp4netns fuse-overlayfs \
  dbus-user-session login

if ! id pbvps >/dev/null 2>&1; then
  useradd --create-home --shell /bin/bash --user-group pbvps
fi

# Add a dedicated subordinate UID/GID range if the account has none.
if ! grep -q '^pbvps:' /etc/subuid 2>/dev/null; then
  usermod --add-subuids 200000-265535 pbvps
fi
if ! grep -q '^pbvps:' /etc/subgid 2>/dev/null; then
  usermod --add-subgids 200000-265535 pbvps
fi

install -d -o pbvps -g pbvps -m 0750 \
  /srv/planetbintang/vmdesktopreic/instances \
  /srv/planetbintang/vmdesktopreic/volumes \
  /srv/planetbintang/vmdesktopreic/backups \
  /srv/planetbintang/whmcs

loginctl enable-linger pbvps

echo
echo "Base preparation completed on Debian 13."
echo "Runtime account: pbvps (unprivileged; not added to sudo)."
echo "Persistent data root: /srv/planetbintang"
echo "Podman: $(podman --version)"
echo
echo "This script does NOT install WHMCS, PHP, Apache, MySQL, ionCube, TLS,"
echo "mail services, DNS, or public firewall rules."
echo "Next: verify rootless Podman as pbvps and configure secure API access."
echo "Obtain WHMCS only from the official WHMCS account with a valid license."
