# REIC Control API — implementation boundary

Status: API CONTRACT / RUNTIME NOT DEPLOYED.

This directory defines the server-side boundary between the VMDESKTOPREIC browser UI and a real container host. It is intentionally separate from the existing desktop runtime and GitHub Pages assets.

## Non-negotiable security model

- The browser talks to this API over HTTPS. It never receives a container-runtime socket, host credential, registry credential, or long-lived infrastructure secret.
- The API authenticates every request, derives the tenant and role from the verified identity, and authorizes each instance against server-side inventory.
- Runtime operations go through a narrow adapter with an allowlist. Do not implement arbitrary shell, arbitrary runtime flags, privileged containers, host namespace sharing, host-root mounts, or public runtime sockets.
- Use rootless Podman where supported. If a privileged runtime is unavoidable, isolate it behind a reviewed local broker with a fixed operation allowlist.
- Enforce CPU, memory, storage, PID, network, image, and placement limits on the server. Never trust browser-provided limits.
- Record actor, tenant, request ID, action, target, outcome, and timestamp in an append-only audit stream. Never log secrets.
- Require CSRF protection for cookie-based sessions, rate limits, short-lived console credentials, and explicit confirmation for destructive actions.
- Store secrets in the host secret manager or protected environment injection. Never commit .env files or tokens.

## API contract

The OpenAPI contract is in `openapi.yaml`. The initial API surface is deliberately limited to inventory, approved image catalogue, instance lifecycle, measured metrics, and events.

Creation accepts only an approved `imageId` and named server-side resource/network profiles. It must not accept an arbitrary image URL or raw container runtime options.

## Runtime adapter requirements

The adapter must expose typed operations only:

- list authorized instances;
- create from an approved image and server-side profile;
- inspect, start, stop, restart, and delete an authorized instance;
- return measured metrics and lifecycle events.

The adapter must verify ownership and current state before every mutation. Mutations should be idempotent and queued as jobs where appropriate. Deletion must enforce retention policy and require a separate confirmation token.

## Deployment boundary

Deploy this API on a real Ubuntu 24.04 host or private management node, not GitHub Pages. Bind it to a private interface first; publish it only behind TLS reverse proxy, firewall policy, and identity-aware access controls.

The supplied 100.100.100.100 address is shared/private-network space, not a public IPv4 endpoint. It may be used only over the matching private VPN/network.

## Readiness gates

Before connecting the UI:
1. Host and private management route are provisioned.
2. Runtime is installed and hardened; rootless isolation tests pass.
3. Authentication, tenant RBAC, audit storage, rate limits, and CSRF protections are tested.
4. Resource quotas and approved image catalogue are configured.
5. Backup and restore tests pass.
6. Independent security review and API integration tests pass.

Until then, VMDESKTOPREIC must display **NOT CONNECTED** and must not fabricate live VPS status or metrics.

## Preservation

This is an additive service contract. Keep all existing VMDESKTOPREIC, REIC, RILEMANAJER, VendorDomain, and .L files intact. Implement the server service in this isolated directory or a separate repository, and use a reviewed rollbackable change before any integration into the existing UI.
