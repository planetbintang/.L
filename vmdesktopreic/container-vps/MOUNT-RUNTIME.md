# Ubuntu Runtime Mount — VMDESKTOPREIC

Status: MOUNT DESIGN / NOT YET ATTACHED TO A LIVE VPS.

## Target

Mount the Ubuntu VPS as the compute host behind VMDESKTOPREIC. The browser UI remains on GitHub Pages; it does not mount the VPS filesystem directly. The REIC Control API runs on the Ubuntu host (or a private management node) and connects to the local rootless Podman service through a private Unix socket.

```text
VMDESKTOPREIC UI (GitHub Pages)
        | HTTPS + authenticated API session
        v
REIC Control API (Ubuntu host / private management node)
        | private Unix socket; allowlisted operations only
        v
Rootless Podman runtime
        | per-instance bind mounts / named volumes
        v
Isolated VPS containers
```

## Host directory layout

Create these directories on the Ubuntu host only after host access is provisioned:

- `/srv/planetbintang/vmdesktopreic/instances/` — instance metadata (not secrets).
- `/srv/planetbintang/vmdesktopreic/volumes/` — persistent tenant/application data.
- `/srv/planetbintang/vmdesktopreic/backups/` — encrypted backups.
- `/var/lib/planetbintang/reic-control/` — control-plane state and audit queue.

Use a dedicated unprivileged service account. Set ownership and permissions explicitly; do not make these directories world-writable. Keep secrets outside Git and outside tenant-visible volumes.

## Mount policy

1. Never mount host `/`, `/etc`, `/root`, `/var/run`, the Podman socket, or host device paths into a tenant container.
2. Never expose the Podman socket or host filesystem to browser JavaScript.
3. Bind-mount only a volume assigned to the authorized instance. Default to read-only; permit read-write only for that instance's designated data directory.
4. Enforce per-volume quotas, ownership mapping, SELinux/AppArmor policy where available, and backup/restore policy.
5. Do not allow clients to submit arbitrary host paths. The API resolves an opaque volume ID to a server-owned path after tenant authorization.
6. Use private networks and publish only approved ports through a TLS reverse proxy.
7. Log mount create/change/remove operations with actor, tenant, instance, volume ID, mode, and result. Never log credentials.

## Example mapping

- Instance `app-001` may mount volume `vol-app-001-data` at `/var/lib/app` with read-write access.
- A deployment may mount a separately managed configuration volume at `/run/config` read-only.
- No tenant receives access to another tenant's volume or to the host's management directories.

The accompanying `runtime-mounts.example.yaml` is a policy example, not a live mount command or a secret-bearing deployment file.

## Activation sequence

1. Provision an Ubuntu 24.04 host and a secure private management route.
2. Install and harden rootless Podman; verify user namespaces, cgroups, storage, and network isolation.
3. Create the host directories and dedicated service account.
4. Deploy the REIC Control API and bind it to a private interface; keep runtime access on a local Unix socket.
5. Implement server-side volume-ID resolution, tenant authorization, quota checks, audit logging, and allowlisted mount operations.
6. Connect VMDESKTOPREIC to the authenticated HTTPS API and show measured host/runtime status.
7. Run cross-tenant mount-denial, read-only, quota, backup, and restore tests before production.

## Current connection status

**NOT CONNECTED.** This repository change defines the intended mount boundary only. It does not install Podman, create host directories, mount a volume, provision a VPS, or start the API. The previously supplied `100.100.100.100` address is private/shared-network space and is reachable only through its matching VPN or internal network. Do not label the VPS as online until the API returns a verified health response.
