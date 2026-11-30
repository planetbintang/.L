#!/usr/bin/env bash
# PLANETBINTANG host preparation for Ubuntu Server 24.04 LTS.
# Safe by default: performs checks only. Use --apply to install base packages
# and create the dedicated unprivileged runtime account and data directories.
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

if [[ -r /etc/os-release ]]; then
  . /etc/os-release
else
  echo "Cannot identify operating system (/etc/os-release missing)." >&2
  exit 1
fi

echo "PLANETBINTANG Ubuntu host preparation"
echo "Detected: ${PRETTY_NAME:-unknown}"
if [[ "${ID:-}" != "ubuntu" || "${VERSION_ID:-}" != "24.04" ]]; then
  echo "STOP: this preparation script is scoped to Ubuntu Server 24.04 LTS."
  exit 1
fi

echo
echo "Preflight:"
printf 'Kernel: '; uname -r
printf 'Architecture: '; dpkg --print-architecture
printf 'Memory: '; awk '/MemTotal/ {printf "%.1f GiB\n", $2/1048576}' /proc/meminfo
printf 'Root filesystem: '; df -hP / | awk 'NR==2 {print $4 " available"}'
printf 'Public/private addresses (review manually):\n'
ip -brief address 2>/dev/null || true
echo
echo "Existing services and firewall rules are not changed by --check."

if [[ "$MODE" == "--check" ]]; then
  cat <<'EOF'

CHECK ONLY. No packages, users, services, firewall rules, or files were changed.
Review the host and take a backup/snapshot before applying.
To provision base prerequisites: sudo this-script.sh --apply
EOF
  exit 0
fi

echo
echo "Applying base host prerequisites (no WHMCS payload or license is installed)."
export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get install -y --no-install-recommends \
  ca-certificates curl jq openssl \
  podman uidmap slirp4netns fuse-overlayfs \
  dbus-user-session login

if ! id pbvps >/dev/null 2>&1; then
  useradd --create-home --shell /bin/bash --user-group pbvps
fi

# Ensure subordinate UID/GID ranges exist for rootless Podman.
if ! grep -q '^pbvps:' /etc/subuid; then
  printf 'pbvps:200000:65536\n' >> /etc/subuid
fi
if ! grep -q '^pbvps:' /etc/subgid; then
  printf 'pbvps:200000:65536\n' >> /etc/subgid
fi

install -d -o pbvps -g pbvps -m 0750 \
  /srv/planetbintang/vmdesktopreic/instances \
  /srv/planetbintang/vmdesktopreic/volumes \
  /srv/planetbintang/vmdesktopreic/backups \
  /srv/planetbintang/whmcs

# Enable lingering so the unprivileged user's systemd services can run
# without an interactive login. This does not expose a network service.
loginctl enable-linger pbvps

echo
echo "Provisioning completed."
echo "Runtime account: pbvps (unprivileged; not added to sudo)."
echo "Data root: /srv/planetbintang"
echo "Podman version: $(podman --version)"
echo
echo "NEXT: configure SSH access and firewall from a trusted console, then"
echo "verify rootless Podman as pbvps. Deploy the REIC API behind HTTPS."
echo "WHMCS must be obtained from the official WHMCS account with a valid license."
echo "This script does NOT install WHMCS, PHP, Apache, MySQL, ionCube, or open ports."
