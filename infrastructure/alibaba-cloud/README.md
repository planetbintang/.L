# PLANETBINTANG — Alibaba Cloud RAM Connector

This is an additive backend module for the existing `.L` repository. It does not replace or delete existing REIC, VMDESKTOPREIC, or automation files.

## Architecture

- GitHub repository/branch: `planetbintang/.L` / `io`
- PHP backend: deploy `public/index.php` to a trusted Debian 13 VPS with PHP 8.2+, cURL, and HTTPS.
- Provider: Alibaba Cloud ECS OpenAPI (RPC API, version `2014-05-26`).
- Initial permission: RAM read-only access only.
- Supported route: `GET /ecs/instances`.
- This PHP endpoint is not executable on GitHub Pages. GitHub Pages hosts static files only; the PHP connector must run on the VPS.

## RAM setup

1. Create a dedicated RAM user, e.g. `planetbintang-os`.
2. Attach `AliyunECSReadOnlyAccess` initially. Do not grant administrator or write permissions.
3. Create an AccessKey for that RAM user, or use a supported short-lived STS credential flow in a later hardening phase.
4. Keep the AccessKey ID and Secret only on the VPS. Never commit real credentials, put them in browser JavaScript, or paste them into chat.

## VPS configuration

1. Copy `.env.example` to a root-readable environment file, for example `/etc/planetbintang/alibaba-cloud.env`.
2. Fill in the values directly on the VPS. Generate a long random `PLANETBINTANG_API_TOKEN`.
3. Set permissions: `chown root:www-data /etc/planetbintang/alibaba-cloud.env && chmod 640 /etc/planetbintang/alibaba-cloud.env`.
4. Configure PHP-FPM / Apache or Nginx to load the environment variables from that file.
5. Expose the connector only over HTTPS and set `CORS_ALLOWED_ORIGIN` to the exact trusted frontend origin.
6. Route `/api/alibaba/ecs/instances` to this PHP application, or expose it under a dedicated private API hostname.

Example request:

```sh
curl --fail --silent --show-error \
  -H "Authorization: Bearer $PLANETBINTANG_API_TOKEN" \
  https://YOUR_API_HOST/ecs/instances
```

## Validation

- `php -l public/index.php`
- Confirm unauthenticated requests return HTTP 401.
- Confirm authenticated requests return only the safe instance fields.
- Confirm missing provider credentials return HTTP 503.
- Confirm provider/API errors do not expose credentials or raw provider responses.
- Check PHP-FPM/Apache logs for diagnostic details.

## Safety and scope

The first release is read-only: it cannot start, stop, reboot, create, delete, or resize ECS instances. Do not enable write actions until the user explicitly requests them and the RAM policy has been reviewed. Do not place secrets in GitHub Actions logs, repository files, or static frontend assets.

## Current status

Source files are committed to GitHub only. This does not create an Alibaba account, create an ECS instance, configure RAM, deploy PHP to a VPS, or establish a live authenticated connection. Those steps require the account owner and VPS operator.
