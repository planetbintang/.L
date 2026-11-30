# PLANETBINTANG — Debian 13 (trixie) host preparation

**Selected operating system:** Debian 13 (trixie), installed on a real VPS or physical server.
**Management layer:** VMDESKTOPREIC with rootless Podman and the existing REIC Control API design.
**Branch:** `io`.
**Execution status:** PREPARATION ONLY. No remote host has been provisioned or contacted.

## Preserve existing code

This is an additive Debian 13 preparation path. It does not delete or replace the earlier Ubuntu preparation files, VMDESKTOPREIC frontend, runtime, REIC Control API, OpenAPI contract, or mount policy. Debian 13 is now the selected target; the Ubuntu files remain historical alternatives and should not be used for this deployment.

Existing architecture references:
- [VMDESKTOPREIC container VPS architecture](./ARCHITECTURE.md)
- [Runtime mount policy](./MOUNT-RUNTIME.md)
- [REIC Control API](./control-api/README.md)
- [OpenAPI contract](./control-api/openapi.yaml)
- [Example runtime mount policy](./runtime-mounts.example.yaml)

## Intended host layout

- OS: Debian 13 (trixie), current stable release line.
- Runtime: rootless Podman.
- Service identity: `pbvps`, unprivileged and not a sudo user.
- Persistent directories:
  - `/srv/planetbintang/vmdesktopreic/instances`
  - `/srv/planetbintang/vmdesktopreic/volumes`
  - `/srv/planetbintang/vmdesktopreic/backups`
  - `/srv/planetbintang/whmcs`
- Browser traffic must go through an authenticated HTTPS API/reverse proxy. Never expose a container-engine socket, host shell, private key, or host filesystem path to browser JavaScript.

## Step 1 — inspect the actual server

Copy or clone this repository onto the Debian 13 host, then run:

```bash
sudo bash vmdesktopreic/container-vps/prepare-debian-13.sh --check
```

This is the default, read-only mode. Check CPU architecture, RAM, disk, network interfaces, and ensure you have a provider console/recovery method and a current snapshot/backup.

## Step 2 — install base runtime prerequisites

Only after confirming the target host and recovery access:

```bash
sudo bash vmdesktopreic/container-vps/prepare-debian-13.sh --apply
```

The apply mode installs Podman and rootless-container prerequisites, creates the unprivileged `pbvps` account, sets subordinate UID/GID ranges when absent, creates persistent data directories, and enables user lingering.

It does **not** change SSH configuration, configure firewall rules, expose ports, install a web stack, or install WHMCS. Review the script before execution.

## Step 3 — WHMCS compatibility plan

The current WHMCS 9.1 documentation lists Linux, Apache 2.x, PHP 8.2/8.3/8.4, ionCube Loader 15.0.0 or newer, and required PHP extensions including cURL with SSL, GD2, IMAP, JSON, PDO, PDO_MySQL built with mysqlnd, Reflection, and XML. MySQL 8.x is recommended. Debian 13's package set includes PHP 8.4; WHMCS 9.1 supports PHP 8.4, but the exact ionCube Loader build and all PHP extensions must be verified for the selected architecture before production installation.

Plan:
1. Obtain the official WHMCS release archive from the user's WHMCS account and verify its published integrity information.
2. Confirm a valid WHMCS license and the license/domain activation requirements.
3. Build a dedicated WHMCS application container, separate from the REIC Control API and other tenants.
4. Pin a supported PHP runtime and install the matching ionCube Loader 15.x build from the official ionCube distribution.
5. Use a supported MySQL 8.x database service with private networking, persistent storage, restricted database credentials, and backups. Do not assume Debian's default MariaDB package is interchangeable without checking WHMCS compatibility.
6. Configure Apache 2.x, `mod_rewrite`, TLS, cron, outbound mail, and required PHP extensions.
7. Install WHMCS using its official installation guide; then remove the installer directory and apply the documented restrictive permissions to configuration and writable data directories.
8. Verify the WHMCS System Health page, cron execution, licensing, backup restore, and HTTPS before declaring production-ready.

Official references:
- WHMCS system requirements: https://docs.whmcs.com/9-1/installation-guide/system-requirements/
- WHMCS installation guide: https://docs.whmcs.com/9-1/installation-guide/install-whmcs/
- WHMCS ionCube guide: https://docs.whmcs.com/9-1/installation-guide/install-ioncube-loader/
- WHMCS release notes: https://docs.whmcs.com/releases/9-1/9-1-release-notes/
- Debian 13 release notes: https://www.debian.org/releases/trixie/release-notes.en.html

## Step 4 — network and production prerequisites

1. Provide a publicly reachable address or a supported VPN path for administration. An address in `100.64.0.0/10` is shared address space and is not globally routable on the public internet.
2. Use a domain and DNS zone controlled by the operator. A GitHub Pages hostname is not a DNS zone for the VPS and cannot host the PHP backend.
3. Configure SSH key authentication from the provider console or trusted network. Never send private keys or passwords through chat or commit them to Git.
4. Configure firewall rules only after verifying the active SSH port and recovery access.
5. Put WHMCS and the REIC API behind HTTPS with separate identities, least privilege, audit logs, monitoring, and tested backups.

## Explicit limitations

The GitHub repository commit does not install Debian on a remote VPS. This environment has no connected SSH session or host-provisioning channel. The script is a reviewed preparation artifact, not evidence of execution. No WHMCS proprietary files or license have been downloaded or activated.

Keep the live VMDESKTOPREIC status at **NOT CONNECTED** until authenticated health checks and real host telemetry succeed.
