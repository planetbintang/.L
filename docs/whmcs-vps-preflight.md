# PlanetBintang WHMCS VPS Preflight

Status: READY FOR OPERATOR REVIEW — this checklist does not install packages or modify a server.

This is an additive deployment aid. It does not change the existing .L frontend, VendorDomain files, workflows, or the previously committed deployment plan.

## 1. Current deployment decision

- Application: WHMCS, hosted separately from GitHub Pages.
- Intended server OS: Ubuntu 24.04 LTS.
- Previously supplied address: 100.100.100.100 (operator described it as VPN/internal).
- Existing frontend: https://planetbintang.github.io/.L/
- Public billing hostname: BLOCKED until a domain with controllable DNS is supplied.
- WHMCS license: BLOCKED until acquired.
- VPS authorization/access: BLOCKED until provisioned through a secure channel.

Do not configure public DNS to 100.100.100.100. It is within 100.64.0.0/10 shared address space and is not a globally routable public IPv4 address.

## 2. Run-only preflight commands

Run these commands on the VPS after authorized SSH/VPN access is provisioned. They are read-only diagnostics; they do not install or change anything.

```bash
printf '\n== OS ==\n'
cat /etc/os-release
printf '\n== Kernel ==\n'
uname -a
printf '\n== CPU / RAM ==\n'
nproc
free -h
printf '\n== Disk ==\n'
df -hT
printf '\n== Addresses ==\n'
ip -brief address
printf '\n== Routes ==\n'
ip route
printf '\n== Listening ports ==\n'
sudo ss -tulpn
printf '\n== Firewall ==\n'
sudo ufw status verbose 2>/dev/null || true
printf '\n== Time sync ==\n'
timedatectl status
```

Save the output privately for the deployment operator. Remove public IPs, usernames, hostnames, and other identifying details before sharing diagnostics. Never include passwords, private keys, API tokens, WHMCS license keys, or database credentials.

## 3. Acceptance gates

All gates must pass before production installation:

- [ ] Ubuntu 24.04 LTS confirmed.
- [ ] VPS provider and account owner authorize deployment.
- [ ] Public endpoint or explicitly approved VPN-only staging route confirmed.
- [ ] If public: a domain is owned/controlled and a dedicated billing hostname is chosen.
- [ ] DNS access is confirmed; do not use a github.io subdomain for the VPS.
- [ ] WHMCS license is active for the intended hostname.
- [ ] WHMCS release and its current PHP, ionCube, database and web-server requirements are checked against official documentation.
- [ ] Firewall plan approved: web ports 80/443 only as needed; SSH restricted to trusted VPN/source; database port 3306 never public.
- [ ] Backup and restore destination approved.
- [ ] Secret storage location approved outside Git and outside the public web root.

## 4. Production architecture

```text
Customer browser
      |
      v
Billing hostname (owned domain + HTTPS)
      |
      v
Ubuntu 24.04 VPS
  - Apache / supported PHP / ionCube
  - WHMCS application
  - MySQL (private interface only)
  - Cron / mail / backups / monitoring
      ^
      | server-to-server API; secrets stay server-side
      |
VendorDomain backend integration

Existing GitHub Pages frontend remains separate:
https://planetbintang.github.io/.L/
```

Do not put WHMCS API credentials, database credentials, or license material in GitHub Pages JavaScript, public configuration, or this repository.

## 5. Safe execution order

1. Complete and review the read-only preflight.
2. Confirm domain, DNS, VPS connectivity, license, and backup destination.
3. Approve a change window and take a VPS snapshot/backup.
4. Install only the software versions supported by the currently licensed WHMCS release.
5. Configure HTTPS, least-privilege database access, cron, mail, backups, monitoring, and admin restrictions.
6. Install WHMCS from the official vendor package and complete its documented hardening steps.
7. Build VendorDomain integration server-side; keep credentials in secret storage.
8. Test registration, orders, invoices, payment callbacks, provisioning, email, cron, restore, and audit logging.
9. Launch only after all go-live checks pass.

## 6. Official references

- WHMCS requirements: https://docs.whmcs.com/9-1/installation-guide/system-requirements/
- WHMCS installation: https://docs.whmcs.com/9-1/installation-guide/install-whmcs/
- GitHub Pages custom domains: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages
- IANA IPv4 special-purpose registry: https://www.iana.org/assignments/iana-ipv4-special-registry/iana-ipv4-special-registry.xhtml

## 7. Preservation guarantee

This checklist is a new file only. Existing .L code and assets must remain untouched. WHMCS source files, customer data, database dumps, backups, and secrets must not be committed to this repository.
