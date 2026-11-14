# PostgreSQL → REICDB migration map (proposal)

| Existing source | REICDB target | Notes |
|---|---|---|
| `aireber_users` | `users` | Keep credential hashes in the trusted identity provider; migrate only approved profile metadata. |
| `aireber_sessions` | `sessions` | Revoke existing sessions during cutover; never migrate raw tokens. |
| `aireber_files` | `files` | Move payloads to object storage; preserve owner/path and verify SHA-256. |
| `aireber_settings` | `settings` | One document per owner. |
| `aireber_audit` | `audit_events` | Preserve event order and append-only semantics. |
| `projects` | `projects` | Preserve unique slug and stable IDs. |
| `fs_nodes` | `files` / `projects` | Classify virtual nodes separately from uploaded content; do not blindly copy paths. |
| `chat_sessions` | Separate retention-scoped collection | Migrate only with explicit retention/privacy approval. |
| `reic_kamus_records` | `files` or domain collection | Classify `kind`; validate owner scope and content type. |

## Cutover gates
1. Build a real REICDB adapter and authenticated API; this contract alone is not an engine.
2. Provision isolated staging storage and run schema validation.
3. Export a consistent source snapshot; record row counts and per-record checksums.
4. Transform and import to staging; compare counts, ownership, IDs, indexes, and checksums.
5. Run integration tests for CRUD, pagination, optimistic concurrency, owner isolation, and admin authorization.
6. Test backup and restore, retention, quota enforcement, and load limits.
7. Prepare rollback to the existing PostgreSQL source before any production cutover.
8. Obtain explicit approval and schedule a maintenance window.
9. Keep source read-only during final verification; do not destroy or rewrite source tables until acceptance is signed off.

**Current state:** design and mapping only. No production data was migrated, no PostgreSQL table was dropped, and no backend connection was changed.
