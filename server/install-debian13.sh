#!/usr/bin/env bash
# PLANETBINTANG ThinLinc host preparation for Debian 13.
# Run as root on a newly provisioned VPS. Does not create passwords or expose admin port 1010.
set -Eeuo pipefail

if [[ "${EUID}" -ne 0 ]]; then
  echo "Run as root: sudo bash $0" >&2
  exit 1
fi

. /etc/os-release
if [[ "${ID:-}" != "debian" || "${VERSION_ID:-}" != "13" ]]; then
  echo "This preparation script is intended for Debian 13. Detected: ${PRETTY_NAME:-unknown}" >&2
  exit 1
fi

BUNDLE="${THINLINC_BUNDLE:-/root/thinlinc-server.zip}"
WORKDIR="/opt/planetbintang-thinlinc-install"

echo "[1/5] Installing X11 desktop and base dependencies..."
apt-get update
DEBIAN_FRONTEND=noninteractive apt-get install -y \
  ca-certificates curl unzip xz-utils dbus-x11 xorg xfce4 xfce4-goodies \
  fonts-dejavu-core sudo ufw

echo "[2/5] Setting XFCE as the default ThinLinc session..."
install -d -m 0755 /etc/skel
cat > /etc/skel/.Xclients <<'EOF'
#!/bin/sh
exec startxfce4
EOF
chmod 0755 /etc/skel/.Xclients

echo "[3/5] Checking ThinLinc server bundle..."
if [[ ! -f "$BUNDLE" ]]; then
  cat <<EOF
Base Debian/XFCE preparation completed.

ThinLinc server bundle is not present at: $BUNDLE
Download the SERVER bundle from the official Cendio portal:
  https://www.cendio.com/thinlinc/download/

Upload it to this VPS as $BUNDLE, then rerun this script.
The server installer is vendor-provided and is not redistributed in this repository.
EOF
  exit 0
fi

echo "[4/5] Extracting and launching the official ThinLinc installer..."
install -d -m 0700 "$WORKDIR"
unzip -o "$BUNDLE" -d "$WORKDIR"
INSTALLER="$(find "$WORKDIR" -type f -name install-server -print -quit)"
if [[ -z "$INSTALLER" ]]; then
  echo "Could not find install-server in the supplied bundle." >&2
  exit 1
fi
chmod 0755 "$INSTALLER"
(
  cd "$(dirname "$INSTALLER")"
  ./install-server
)

echo "[5/5] Checking ThinLinc services..."
for service in vsmserver vsmagent tlwebaccess; do
  if systemctl list-unit-files "${service}.service" --no-legend | grep -q "${service}.service"; then
    systemctl --no-pager --full status "$service" || true
  else
    echo "Service not found yet: $service (complete vendor setup if prompted)."
  fi
done

cat <<'EOF'

NEXT STEPS — perform manually after confirming SSH access:
1. Create a normal Linux user: adduser <username>
2. Verify ThinLinc Web Access locally: systemctl status tlwebaccess
3. Permit TCP 300 in your VPS provider firewall and host firewall.
4. Point desktop.planetbintang.com A/AAAA records to this VPS.
5. Test https://desktop.planetbintang.com:300/
6. Keep TCP 1010 (ThinLinc administration) private; do not expose it publicly.
7. Use a valid ThinLinc license/subscription appropriate to concurrent users.

Do not enable UFW remotely until you have allowed the actual SSH port used by this VPS.
EOF
