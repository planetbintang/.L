# PLANETBINTANG — Ubuntu Server 24.04 LTS host preparation

**Target:** a real Ubuntu Server 24.04 LTS host for PLANETBINTANG, managed by VMDESKTOPREIC.
**Repository branch:** `io`.
**Current execution status:** PREPARATION ONLY — no remote host has been provisioned or contacted.

## Existing implementation preserved

This is an additive host-provisioning layer. It does not replace the existing VMDESKTOPREIC runtime, REIC Control API, OpenAPI contract, mount policy, or frontend files.

Related architecture:
- [Container VPS architecture](./ARCHITECTURE.md)
- [Runtime mount policy](./MOUNT-RUNTIME.md)
- [Control API contract](./control-api/README.md)
- [OpenAPI specification](./control-api/openapi.yaml)
- [Example mount policy](./runtime-mounts.example.yaml)

## Target layout

- OS: Ubuntu Server 24.04 LTS on a real VPS or physical server.
- Container runtime: rootless Podman.
- Runtime account: `pbvps`, unprivileged and not a sudo user.
- Persistent host data:
  - `/srv/planetbintang/vmdesktopreic/instances`
  - `/srv/planetbintang/vmdesktopreic/volumes`
  - `/srv/planetbintang/vmdesktopreic/backups`
  - `/srv/planetbintang/whmcs`
- Public browser access must terminate at an HTTPS reverse proxy/API gateway. Never expose Podman sockets, SSH credentials, or host paths to the browser.

## 1. Inspect first

Copy this repository to the Ubuntu host, then run:

```bash
sudo bash vmdesktopreic/container-vps/prepare-ubuntu-24.04.sh --check
```

The default mode is check-only. Review OS version, disk, memory, network addressing, and take a recoverable server snapshot before applying.

## 2. Apply base prerequisites

Only after confirming this is the intended Ubuntu 24.04 host and you have console/recovery access:

```bash
sudo bash vmdesktopreic/container-vps/prepare-ubuntu-24.04.sh --apply
```

The apply mode installs base packages for rootless Podman, creates the unprivileged `pbvps` account and persistent directories, and enables user lingering. It does **not** change SSH configuration, enable or rewrite firewall rules, expose ports, install a web stack, or install WHMCS.

## 3. WHMCS application requirements

Use the current supported WHMCS release from the official account/download area and a valid license. Never commit the proprietary WHMCS archive, license key, database password, admin password, or private keys to Git.

WHMCS 9.1 requirements include:
- Linux and Apache 2.x (with `mod_rewrite` recommended)
- PHP 8.2, 8.3, or 8.4
- ionCube Loader 15.0.0 or newer
- Required PHP extensions including cURL with SSL, GD2, IMAP, JSON, PDO, PDO_MySQL built with mysqlnd, Reflection, and XML
- MySQL 8.x recommended

Official references:
- https://docs.whmcs.com/9-1/installation-guide/system-requirements/
- https://docs.whmcs.com/9-1/installation-guide/install-whmcs/
- https://docs.whmcs.com/9-1/installation-guide/install-ioncube-loader/
- https://www.whmcs.com/download/

Do not install PHP 8.4 before confirming the selected WHMCS release and ionCube compatibility. Follow the release notes' dependency-upgrade order.

## 4. Network and production prerequisites

Before public deployment:
1. Provide a globally reachable public IP or a supported VPN/private access path for administration.
2. Use a domain and DNS zone that the operator controls. A GitHub Pages hostname is not a DNS zone for this VPS and cannot host the PHP backend.
3. Configure SSH key authentication from the server console or trusted network; do not share private keys in chat.
4. Configure firewall rules only after confirming the active SSH port and recovery path. Do not lock out the administrator.
5. Put REIC Control API and WHMCS behind HTTPS with separate identities, least-privilege access, audit logs, backups, and monitoring.

## 5. Explicit non-goals

This repository change does not:
- Create an Ubuntu server or VPS.
- Establish an SSH session or execute commands on a remote machine.
- Claim that the runtime is connected.
- Download or redistribute WHMCS proprietary software.
- Create or activate a WHMCS license.
- Publish a live WHMCS site.

The live status remains **NOT CONNECTED** until host health and authenticated API telemetry are verified.
