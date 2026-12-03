# PLANETBINTANG ThinLinc VPS

Target host: Debian 13 x86_64 VPS  
Desktop: XFCE/X11  
Browser endpoint: `https://desktop.planetbintang.com:300/` (only after DNS and server setup)  
ThinLinc Web Access default TCP port: `300`

## What this repository provides

- A preparation/installation script for Debian 13 and XFCE.
- A guided handoff to the official ThinLinc server installer.
- No embedded vendor binaries, passwords, API keys, or license files.

## Provision the VPS first

Create a VPS with a public IPv4 address (and IPv6 if available), Debian 13 x86_64, at least 2 vCPU, 4 GB RAM and 40 GB SSD for a light single-user XFCE setup. Increase resources for concurrent sessions or heavier applications. Keep SSH access available.

A VPS is not created by GitHub Pages or by this repository. Provision it with your hosting provider, then connect as root or a sudo-capable administrator.

## Install

1. Download the **ThinLinc server bundle** from the official Cendio download page: https://www.cendio.com/thinlinc/download/
2. Upload the server ZIP to the VPS at `/root/thinlinc-server.zip`.
3. Copy this repository's `server/install-debian13.sh` to the VPS.
4. Run:

```bash
sudo THINLINC_BUNDLE=/root/thinlinc-server.zip bash install-debian13.sh
```

5. Complete the official interactive installer and its `tl-setup` configuration. Review Cendio's current Debian platform notes before production use: https://www.cendio.com/thinlinc/docs/platforms/ubuntu/
6. Create a normal Linux user with `sudo adduser <username>`; do not use root for desktop sessions.
7. Verify services:

```bash
sudo systemctl status vsmserver vsmagent tlwebaccess
```

## DNS and network

Create an `A` record for `desktop.planetbintang.com` pointing to the VPS public IPv4 address (and `AAAA` only if IPv6 is configured correctly).

ThinLinc Web Access uses TLS on TCP 300 by default. Allow TCP 300 in the VPS provider firewall and host firewall. Keep SSH reachable on the actual configured SSH port. Do **not** expose TCP 1010 (ThinLinc administration), TCP 9000 (master service), or VNC session ports to the public Internet unless a documented cluster design specifically requires them. Never enable UFW remotely before allowing the actual SSH port.

When the server is ready, test:

```text
https://desktop.planetbintang.com:300/
```

The current portal at `/desktop/` opens the configured ThinLinc hostname. It does not tunnel desktop sessions through GitHub Pages.

## Important compatibility and licensing note

Cendio's installer and platform notes determine the exact supported Debian release and dependencies. Debian 13 should be validated against the current vendor platform notes before production deployment; this script prepares XFCE and launches the vendor installer but cannot guarantee vendor support for every Debian 13 point release.

ThinLinc server software must be downloaded from Cendio. Confirm the applicable license/subscription and concurrent-user allowance with Cendio. Do not commit the bundle or license to GitHub.

## Official references

- Quick start: https://www.cendio.com/thinlinc/docs/install/
- Debian/Ubuntu platform notes: https://www.cendio.com/thinlinc/docs/platforms/ubuntu/
- Downloads: https://www.cendio.com/thinlinc/download/
- Web Access and port configuration: https://www.cendio.com/resources/docs/tag/tlwebaccess_server.html
