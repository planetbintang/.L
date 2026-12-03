# PLANETBINTANG GitHub OAuth + Alibaba Cloud RAM

Additive PHP authentication module for `planetbintang/.L`, branch `io`. Existing application files are not replaced.

## Important architecture boundary

GitHub OAuth authenticates the person to PLANETBINTANG. It does not authenticate to Alibaba Cloud and does not create or link an Alibaba account. Alibaba API calls use a separate dedicated RAM identity held only by the PHP backend.

GitHub Pages is static hosting and cannot execute PHP or securely hold OAuth client secrets. Deploy this PHP module and the Alibaba API gateway on a trusted Debian 13 VPS over HTTPS. The static site can call the API only after configuring a trusted API origin and credentialed CORS/session-cookie policy.

## Endpoints

- `GET /auth/github/login.php` — start OAuth Authorization Code flow with PKCE S256 and random state.
- `GET /auth/github/callback.php` — validate state, exchange code, fetch GitHub profile, rotate session ID.
- `GET /auth/github/me.php` — return minimum GitHub profile and CSRF token.
- `POST /auth/github/logout.php` — CSRF-protected logout.
- `GET /api/alibaba/ecs/session-instances.php` — GitHub-session-protected, read-only ECS inventory.

The GitHub access token is not retained in the PHP session. Only minimum profile fields are stored.

## GitHub OAuth App setup

Create an OAuth App under GitHub Developer Settings. Set its Authorization callback URL to the exact value configured in `GITHUB_REDIRECT_URI`, for example:

`https://YOUR_API_HOST/auth/github/callback.php`

Configure `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `GITHUB_REDIRECT_URI`, `APP_BASE_URL`, and `GITHUB_ALLOWED_LOGINS` in the VPS environment. The allowlist is fail-closed: leave it empty to deny all logins; populate it with exact trusted GitHub login names. Do not put the client secret in frontend JavaScript, GitHub Pages, or repository files.

## Alibaba RAM setup

Create a dedicated RAM user such as `planetbintang-os` and initially attach `AliyunECSReadOnlyAccess`. Configure `ALIBABA_ACCESS_KEY_ID`, `ALIBABA_ACCESS_KEY_SECRET`, and `ALIBABA_REGION` on the VPS only. Never use the Alibaba root account AccessKey.

The gateway currently only reads ECS inventory. Start, stop, reboot, create, delete, and resize actions are deliberately not implemented.

## Debian 13 deployment notes

Requirements: PHP 8.2+ with cURL, HTTPS reverse proxy, and a writable private PHP session directory. Set the environment variables through the PHP-FPM pool, systemd environment file, or a secret manager. Ensure the environment file is outside the web root and mode 0640 or stricter.

Example:
```sh
sudo install -d -m 0750 -o root -g www-data /etc/planetbintang
sudo install -m 0640 -o root -g www-data .env.example /etc/planetbintang/auth-github.env
php -l infrastructure/auth-github/bootstrap.php
php -l infrastructure/auth-github/login.php
php -l infrastructure/auth-github/callback.php
php -l infrastructure/auth-github/me.php
php -l infrastructure/auth-github/logout.php
php -l infrastructure/alibaba-cloud/public/session-instances.php
```

Map the API paths to the PHP files in the web server. Configure the proxy to overwrite forwarded-proto headers, then set `TRUST_PROXY_HTTPS=1` only if that proxy is trusted. Use HTTPS end-to-end.

## Browser integration

The root dashboard now has an additive GitHub login control and loads `infrastructure/auth-github/widget.js`. Before it can be used, set the `pb-auth-api` meta tag in the root `index.html` to the API's HTTPS origin (for example `https://api.example.com`); it is intentionally blank until the actual VPS hostname is known. The frontend navigates to `/auth/github/login.php`. For session checks and ECS calls use `fetch(..., { credentials: 'include' })`. For logout, first read `csrfToken` from `me.php`, then send it in the `X-CSRF-Token` header. Set `CORS_ALLOWED_ORIGIN` to the exact frontend origin (no path, no wildcard). The example uses `SESSION_COOKIE_SAMESITE=None` and Secure cookies for a cross-origin GitHub Pages frontend. Browsers may still block third-party cookies; the most reliable production setup is to serve the frontend and API on the same registrable site (for example, both under a domain you control). Do not use wildcard origins.

## Verification and status

Run PHP lint on all files, then configure the OAuth App and RAM credentials on the VPS. Test login, callback state mismatch rejection, session cookie flags, unauthenticated ECS endpoint (401), and authenticated ECS inventory with a RAM user.

Files in this repository are source only. Committing them does not deploy the PHP backend, create a GitHub OAuth App, create a RAM user, provision ECS, or establish a live authenticated connection.
