# GALERI API contract

This folder defines the first versioned contract for routes already called by `galeri/index.html`.

## Validate

Run with Node.js 18 or newer (no third-party dependencies):

```sh
node scripts/test-api-contract.mjs
```

## Contract boundary

- The browser client currently uses a configurable API origin from `galeri/api-config.js` and sends same-origin credentials for account operations.
- Account profile, file listing, file download, and logout operations are session-protected.
- Public media listing is intentionally unauthenticated.
- The contract records observed request fields and response fields. Where the existing client does not inspect a payload, the schema remains deliberately open rather than inventing backend behavior.
- The repository is hosted on GitHub Pages. It cannot itself provide trusted authentication, private file storage, database transactions, or background jobs.
- The cookie scheme name in OpenAPI is a deployment recommendation, not a verified live cookie name. Confirm the backend implementation before enforcing it.

## Error and compatibility rules

- Errors returned to the browser use a safe JSON `error` string; never return stack traces, secrets, password hashes, or internal paths.
- Keep `/api/v1` stable. Introduce incompatible changes under a new version and document migration behavior.
- Validate all untrusted input on the server. UI validation is supplementary only.
- Enforce ownership checks for every private file operation; never trust a client-supplied account or tenant identifier.
- Add pagination cursors, idempotency, rate limits, CSRF defenses, and audit-event schemas when the backend implementation is selected. They are not claimed as live capabilities by this baseline.

## Status

Contract baseline and dependency-free structural test added. No backend endpoint, authentication service, storage provider, or production configuration was created or activated by this change.
