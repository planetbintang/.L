# REICDB — PlanetBintang Data Foundation

REICDB is defined here as a storage abstraction and collection contract for PlanetBintang. This foundation does **not** claim that a production database engine, durable storage, API, or migration runner is already deployed.

## Prompt 016 — Data architecture
- Define collection/document envelope and stable identifiers.
- Separate account metadata, projects, files, media assets, settings, audit events, and repository snapshots.
- Keep database access behind a replaceable adapter; UI code must not connect directly to storage.

## Prompt 017 — REICDB schema
- Canonical record schema: `schema/reicdb-record.schema.json`.
- Collection catalog and ownership rules: `schema/collections.v1.json`.
- Use schema versioning and explicit migration records; reject unknown schema versions safely.

## Prompt 018 — File and media storage
- Store file metadata and opaque object-storage keys in REICDB.
- Store binary/media payloads in a dedicated object store, not in large JSON documents.
- Verify SHA-256 checksums, MIME type, byte size, upload ownership, and visibility at the server.
- Never publish private object keys or signed URLs in public manifests.

## Prompt 019 — Access and integrity
- Every user-owned query must include authenticated owner scope at the server boundary.
- Admin authorization is checked on every privileged server operation.
- Use optimistic concurrency via `_version`; reject stale writes with CONFLICT.
- Keep audit events append-only and avoid logging secrets or raw tokens.
- Enforce quotas, pagination, rate limits, backups, and restore drills in the service layer.

## Prompt 020 — Migration and compatibility
- Map current PostgreSQL/Drizzle tables to REICDB collections before any cutover.
- Preserve source data and identifiers; compare record counts and checksums in a staging environment.
- Dual-write/read only after an explicit consistency design and rollback plan.
- Do not remove existing PostgreSQL migrations or change production connection settings until a real REICDB adapter passes integration, load, security, backup, and restore tests.

## Current repository evidence
The repository contains a Drizzle PostgreSQL schema and migrations under `aireber/db` and `aireber/netlify/database/migrations`, including file, account, session, project, and audit tables. These remain the existing backend persistence implementation. This branch adds the REICDB contract without pretending that PostgreSQL has already been replaced.

## Files
- `schema/reicdb-record.schema.json` — JSON Schema for a record envelope.
- `schema/collections.v1.json` — collection catalog and constraints.
- `src/adapter-contract.ts` — framework-neutral adapter interface.
- `MIGRATION-MAP.md` — source-to-target migration plan.
