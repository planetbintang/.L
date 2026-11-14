# GALERI media intake pipeline

## Implemented in the static client

`media-pipeline.js` intercepts the Galeri upload form before the legacy handler and performs a preflight:

- 50 MiB client-side size ceiling.
- Explicit JPEG, PNG, WebP, GIF, MP4, and WebM allowlist; SVG and unknown formats are rejected.
- Magic-byte signature check, with a mismatch check against the browser MIME hint.
- Safe filename normalization; title, description, and accessibility alt text validation.
- Image decode and dimension sanity checks.
- SHA-256 digest before requesting a private upload intent.
- Session check against `GET /api/v1/me`.
- Upload intent request with metadata and initial `draft` status.
- HTTPS-only, short-lived upload URL expectation; upload request does not send account cookies to object storage.
- Successful upload is labelled DRAFT, not published.

## Required server-side behavior

Browser validation is bypassable and is never a security boundary. The API and object-storage worker must independently:

1. Enforce authentication, ownership, authorization, CSRF/origin policy, rate limits, quotas, and the same size/MIME allowlist.
2. Inspect file signatures from the received bytes; do not trust filename extensions or client-supplied MIME.
3. Recompute SHA-256 server-side and deduplicate within the appropriate owner/tenant scope.
4. Decode images in a sandbox with pixel/dimension limits; strip unsafe metadata where appropriate.
5. Generate thumbnails/previews server-side, store them privately, and publish only approved derivatives.
6. Keep new media in `draft`; require a separate review/approval workflow before publication.
7. Issue short-lived, single-purpose HTTPS upload URLs; never expose storage credentials.
8. Use soft deletion and a retention/purge worker; verify ownership and record an immutable audit event.

## API request/response contract

The versioned OpenAPI contract describes `POST /api/v1/files` as an upload-intent operation. The response includes an object ID and short-lived `uploadUrl`; `uploadMethod` is PUT and the URL expires at `expiresAt`. A duplicate checksum or conflicting request returns 409. The existing `GET /api/v1/files` remains the account file list. Controlled deletion is described by `DELETE /api/v1/files/{fileId}/content`.

The client currently expects the upload-intent response to include `id`, `uploadUrl`, `uploadMethod`, and optional `uploadHeaders`. The server contract must be implemented before real uploads can succeed.

## Honest status

Implemented: client preflight and API contract/documentation. Not implemented or activated here: backend byte inspection, signed URL issuer, object storage, thumbnail worker, server-side deduplication, audit persistence, deletion worker, or production API. No media is uploaded by this repository change alone.
