# VMDESKTOPREIC — Container VPS Architecture

Status: ARCHITECTURE BASELINE / NOT YET CONNECTED TO A HOST CONTAINER RUNTIME.

## Product decision

VMDESKTOPREIC is the PlanetBintang container-VPS control panel (control plane). It is no longer treated as only a desktop metaphor. The desktop is the management interface; actual workloads run as isolated Linux containers on a separately provisioned host.

A container is not a full virtual machine: containers share the host kernel. Workloads requiring a separate kernel, nested virtualization, or stronger VM-level isolation must run in a hypervisor-backed VM instead.

## Target topology

```text
Browser
  |
  v
VMDESKTOPREIC (existing GitHub Pages UI)
  |
  | HTTPS + authenticated session; no host socket in browser
  v
PlanetBintang REIC Control API (separate server-side service)
  |
  | private Unix socket / rootless Podman or tightly restricted runtime adapter
  v
Container host — Ubuntu 24.04 LTS
  |-- VPS container: customer / project A
  |-- VPS container: customer / project B
  |-- WHMCS container (only after license + domain + host are ready)
  |-- monitoring / backup agents
  |
  +-- persistent volumes, quotas, private networks, firewall policy
```

The current public frontend remains at https://planetbintang.github.io/.L/. GitHub Pages cannot run Docker/Podman, host a database, or execute Linux containers. The control API and container runtime must live on a real VPS or dedicated host.

## Responsibilities

### VMDESKTOPREIC UI
- VPS inventory and lifecycle view: create, start, stop, restart, inspect, and delete.
- Resource view: CPU, memory, disk, network, uptime, and container health.
- Image/template catalogue with version pinning.
- Console/terminal access through a separately authenticated, audited streaming gateway.
- Volume, snapshot, backup, network, firewall, and access-key management.
- Activity log, quotas, usage metering, and clear status labels (RUNNING, STOPPED, ERROR, UNAVAILABLE).

The UI must display UNAVAILABLE when the API is not configured. It must never show simulated resource values as live host telemetry.

### REIC Control API
- Authenticate every operator/customer request and enforce tenant-level RBAC.
- Validate every lifecycle action and resource limit server-side.
- Maintain an inventory database; do not trust tenant IDs or container IDs supplied by the browser without authorization checks.
- Submit jobs to a narrow runtime adapter; never expose a raw Docker/Podman socket or arbitrary host command endpoint to the browser.
- Use idempotency keys for create/delete operations and audit every privileged action.
- Keep secrets in server-side secret storage, never in Git, HTML, JavaScript, or localStorage.

### Container host
- Ubuntu 24.04 LTS with a supported, patched rootless container runtime where feasible.
- Dedicated unprivileged service accounts, namespaces, cgroups, seccomp, AppArmor, read-only base filesystems, and dropped Linux capabilities.
- Per-tenant CPU, RAM, process, storage, and network limits.
- Private bridge networks; deny inbound by default; publish only explicitly approved ports through a reverse proxy/firewall.
- Persistent data volumes separated from disposable container layers.
- Centralized logs, metrics, backups, restore tests, patching, and host monitoring.

## API contract baseline

All endpoints require HTTPS and authenticated server-side authorization. Example prefix: `/api/v1/compute`.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/instances` | List only instances visible to the caller |
| POST | `/instances` | Create from approved image/template and bounded resource profile |
| GET | `/instances/{id}` | Inspect authorized instance |
| POST | `/instances/{id}/start` | Start |
| POST | `/instances/{id}/stop` | Graceful stop |
| POST | `/instances/{id}/restart` | Restart |
| DELETE | `/instances/{id}` | Delete after explicit confirmation and retention policy |
| GET | `/instances/{id}/metrics` | Host/runtime measured metrics |
| GET | `/instances/{id}/events` | Authorized lifecycle/audit events |
| GET | `/images` | Approved, scanned, version-pinned images |
| GET | `/volumes` | Authorized persistent volumes |
| POST | `/instances/{id}/snapshots` | Create snapshot through a controlled job |

Creation payload must use an allowlisted image identifier and bounded profile, for example:
- imageId: approved catalogue ID (not arbitrary image URL)
- cpuLimit: server-enforced integer/millicore ceiling
- memoryLimitBytes: server-enforced positive limit
- storageLimitBytes: server-enforced quota
- region/hostPool: server-approved placement key
- networkProfile: server-approved isolated network profile

Do not accept arbitrary privileged mode, host PID/network namespaces, host path mounts, device mappings, raw runtime flags, or user-supplied shell commands.

## Security requirements before exposing the API

1. Bind the runtime socket only to a private local channel; never publish it on TCP.
2. Prefer rootless Podman or an equivalent restricted runtime adapter. If a rootful daemon is required, isolate it behind a narrow privileged broker with a reviewed command allowlist.
3. Do not provide a generic `exec` endpoint or mount the host root filesystem into tenant containers.
4. Apply tenant RBAC, CSRF protection for cookie sessions, rate limits, audit logs, and short-lived console tokens.
5. Use signed/pinned images from an approved registry; scan images before making them available.
6. Enforce cgroup resource limits, disk quotas, network isolation, egress policy, and per-tenant process limits.
7. Keep management plane and customer workloads on separate networks.
8. Back up persistent volumes and control-plane metadata; perform restore tests before production.
9. Store API keys, registry credentials, TLS private keys, and WHMCS credentials only in server-side secret storage.
10. Treat console/terminal access as privileged access; log session start/end and actor identity.

## WHMCS placement

WHMCS may later be deployed as a dedicated, separately isolated workload managed by VMDESKTOPREIC. It must not share a tenant container with untrusted workloads. Production activation remains blocked until:
- a real VPS/host and authorized access path are provisioned;
- a domain and DNS zone controlled by PlanetBintang are available;
- a valid WHMCS license is acquired;
- supported PHP, ionCube, database, HTTPS, mail, cron, backup, and hardening requirements are verified.

The supplied 100.100.100.100 address is within 100.64.0.0/10 shared address space and is not a public globally routable IPv4. It can be used only within the appropriate private network/VPN context.

## Existing integration status

- Existing VMDESKTOPREIC desktop and REIC runtime files remain unchanged.
- Existing RILEMANAJER storage bridge is a separate storage feature; it is not a container runtime.
- Existing storage API contract currently describes capacity/namespace reads and explicitly notes that authenticated object write operations are not implemented. Do not infer that container lifecycle APIs already exist.
- The frontend must show the container VPS service as NOT CONNECTED until a real control API is deployed and health-checked.

## Implementation sequence

1. Provision a host and private management network; run read-only OS/network preflight.
2. Select and harden the rootless container runtime; test resource isolation.
3. Implement the REIC Control API and inventory database on the host, with RBAC and audit logs.
4. Add a runtime adapter exposing only the allowlisted lifecycle operations above.
5. Add a VMDESKTOPREIC UI module that consumes the API and reports real measured state.
6. Add templates, quotas, volumes, snapshots, metrics, console gateway, and billing metering.
7. Deploy a non-production test workload; test isolation, abuse limits, backup, and restore.
8. Add WHMCS as a dedicated workload only after all license/domain/host prerequisites are met.
9. Launch after independent security review and end-to-end acceptance tests.

## Preservation rule

This document is an additive architecture specification. Do not delete, rename, overwrite, or reformat existing VMDESKTOPREIC, REIC, RILEMANAJER, VendorDomain, or .L files when implementing it. New runtime services should live in a separate directory/repository or be added as new files with independent review and rollback.
