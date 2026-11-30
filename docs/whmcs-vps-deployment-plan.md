# PlanetBintang WHMCS VPS Deployment Plan

Status: PREPARATION ONLY — no VPS connection, installation, DNS change, or WHMCS activation has been performed.

## Confirmed inputs
- Target OS: Ubuntu 24.04 LTS
- Supplied address: 100.100.100.100
- Address classification supplied by operator: internal/VPN
- Currently controlled web address: planetbintang.github.io
- WHMCS license: not yet acquired
- VPS access: not yet provisioned
- Preservation requirement: do not delete or replace existing .L code.

## Deployment blockers
1. 100.100.100.100 is inside 100.64.0.0/10 (Shared Address Space / CGNAT), not a globally routable public IPv4. It may remain useful for private administration over the relevant VPN, but it cannot by itself serve a public WHMCS portal.
2. planetbintang.github.io is a GitHub Pages hostname, not a DNS zone controlled by PlanetBintang. Do not attempt to point it at the VPS or create a VPS subdomain beneath github.io.
3. A public WHMCS installation needs a hostname whose DNS the operator controls, a reachable server or supported reverse-proxy/tunnel architecture, HTTPS, and a valid WHMCS license.
4. No VPS credentials or authorized deployment channel are currently available. Do not store SSH passwords, private keys, API tokens, or license keys in this repository.

## Target architecture (after blockers are resolved)
- Existing public frontend remains: https://planetbintang.github.io/.L/
- Existing VendorDomain frontend remains in the .L repository.
- WHMCS runs as a separate PHP/MySQL application on Ubuntu 24.04 VPS.
- Proposed billing hostname: ptl.<OWNED-DOMAIN> (placeholder only; do not configure until domain ownership and DNS access are confirmed).
- WHMCS API is consumed by a separately implemented VendorDomain integration. Never expose WHMCS API credentials in browser-side JavaScript or GitHub Pages assets.

## Safe staging option
If the VPS is reachable only over a private VPN, an administrator may prepare a VPN-only staging instance using private DNS. This is not a public customer portal and must not be represented as production-ready. Keep it behind VPN/firewall restrictions until a controlled public hostname and HTTPS are available.

## Server baseline
Use the current WHMCS 9.1 system-requirements page as the source of truth at installation time:
https://docs.whmcs.com/9-1/installation-guide/system-requirements/

The documented baseline includes Linux, Apache 2.x (with mod_rewrite recommended), PHP 8.2/8.3/8.4, ionCube Loader 15.0.0+, required PHP extensions, and MySQL 8.x recommended. Confirm the exact supported combination and WHMCS release immediately before installation; do not assume a version from an old tutorial.

## Deployment sequence
1. Obtain a VPS with supported Ubuntu 24.04 access and confirm whether it has a public IPv4, public IPv6, or only VPN connectivity.
2. Acquire/control a real domain and create a dedicated billing subdomain in its DNS zone.
3. Confirm firewall policy: allow only required public web ports (80/443); restrict SSH to a trusted source or VPN; never expose database port 3306 publicly.
4. Purchase/activate a valid WHMCS license and download the official release from WHMCS.
5. Install and verify Apache, a supported PHP version, ionCube Loader, required PHP extensions, and MySQL.
6. Create a dedicated least-privilege database and database user; use unique generated secrets stored outside the web root.
7. Deploy WHMCS files, complete the official installer over HTTPS, remove the installation directory, and apply documented file permissions.
8. Move writable/private WHMCS data outside the public document root where supported by the release documentation.
9. Configure cron, mail delivery, backups, monitoring, updates, and administrator access restrictions.
10. Integrate VendorDomain server-to-server with WHMCS API. Store API credentials only in server-side secret storage.
11. Test customer registration, order lifecycle, invoice generation, payment callbacks, service provisioning, email, cron, restore, and audit logs before launch.

## Preservation and change-control rules
- Do not delete, rename, overwrite, or reformat existing .L files as part of WHMCS deployment.
- Keep WHMCS application files and database separate from the GitHub Pages repository.
- Any future integration change should be additive, reviewed, and committed independently.
- Never commit secrets, customer data, database dumps, WHMCS licensed source packages, or private backups.
- Back up existing files and database before any future change to the live VPS.

## Go-live checklist
- [ ] Publicly routable VPS endpoint or explicitly approved secure tunnel/reverse proxy
- [ ] Domain ownership and DNS access confirmed
- [ ] Billing hostname resolves to the approved endpoint
- [ ] HTTPS certificate valid
- [ ] WHMCS license active for the production hostname
- [ ] Supported PHP/ionCube/MySQL combination verified
- [ ] Installer removed and permissions hardened
- [ ] Admin access protected; MFA enabled where supported
- [ ] Cron, email, backups, monitoring, and restore tested
- [ ] VendorDomain API integration tested server-side
- [ ] Existing GitHub Pages site and .L code regression-tested

## Official references
- WHMCS system requirements: https://docs.whmcs.com/9-1/installation-guide/system-requirements/
- WHMCS installation: https://docs.whmcs.com/9-1/installation-guide/install-whmcs/
- GitHub Pages custom domains: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages
- IANA IPv4 special-purpose registry: https://www.iana.org/assignments/iana-ipv4-special-registry/iana-ipv4-special-registry.xhtml
