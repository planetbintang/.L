# GALERI admin, review, and publication workflow

## Role matrix

| Role | Draft/upload | Submit for review | Review/approve | Publish/unpublish | Restore |
|---|---:|---:|---:|---:|---:|
| Contributor/uploader | Own items | Own items | No | No | No |
| Reviewer | Read assigned queue | No | Yes, not own submission by default | No | No |
| Publisher | Read approved items | No | No | Yes | No |
| Administrator | Authorized management | Yes | Yes (separation-of-duty policy applies) | Yes | Yes |
| Owner | Own account data | Own items | No by default | No by default | Own items only if policy permits |

Roles are server-side claims, never values trusted from browser input. The backend must check resource ownership, tenant scope, role, current status, and version on every state-changing request.

## Lifecycle

`draft → pending_review → approved → published → unpublished`

A reviewer may transition `pending_review → rejected`; the contributor may edit and resubmit a rejected item to `pending_review`. Soft deletion moves an eligible item to `deleted` while retaining metadata and audit history. Restore returns it to `draft` (never directly to public), subject to retention policy and fresh validation.

Invalid transitions return `409`. Stale optimistic versions also return `409`; clients must refresh rather than silently overwrite.

## API contract

- `POST /api/v1/files/{fileId}/submit-review`
- `POST /api/v1/files/{fileId}/review` with `decision: approve|reject`
- `POST /api/v1/files/{fileId}/publish`
- `POST /api/v1/files/{fileId}/unpublish`
- `POST /api/v1/files/{fileId}/restore`

All operations require an authenticated session and a session-bound `X-CSRF-Token`. The server must ignore any client-supplied actor/role/owner identity. Every action records actor ID, resource ID, action, prior/new status, timestamp, reason, and resource version. Audit records are append-only and must redact secrets and personal data not needed for accountability.

Publishing is a distinct privileged action after approval. The public media endpoint and public object URLs must filter strictly to `published`; unpublish must revoke public delivery before success. Soft deletion must not physically purge immediately; a retention worker handles final purge under policy.

## UI and destructive-action rules

- Preview is read-only and must not change publication state.
- Forms validate required title, description, and alt text before submission; server repeats all validation.
- Show clear pending, rejected, approved, published, unpublished, and deleted states.
- Publish, unpublish, delete, and restore require an explicit confirmation naming the item and action.
- Disable duplicate submissions while a request is in flight; surface safe errors and preserve entered form values.
- Keyboard users can reach every action; focus returns to the invoking control after dialogs close.

## Security and operational requirements

GitHub Pages is static hosting. It cannot enforce roles, CSRF, audit persistence, approval, or publication authorization. Those checks belong in a trusted backend. CSRF validation must verify token/session binding and origin policy. Use idempotency or optimistic version checks for retries; never interpret a network timeout as proof that an action failed. Log state transitions without tokens, passwords, signed URLs, or file contents.

## Honest implementation status

This repository change defines the API and workflow contract only. No admin backend, role provider, CSRF issuer/validator, durable audit store, moderation queue, or publication worker is implemented or activated. The static site must not simulate a successful privileged action or claim media is published until the backend confirms it.
