# REICDB — experimental engine foundation

REICDB is the approved PlanetBintang-native database target for GALERI. This implementation remains isolated from production API traffic.

## Added in this phase

- Transaction commits build and validate the complete candidate state before appending to the WAL; invalid writes are rejected without changing the committed sequence.
- Data rules include email format, scrypt hash format, allowed account roles/statuses, session expiry, folder-name bounds, relative storage keys, unique identities, ownership references, media workflow states and storage quota bounds.

- Append-only WAL with sequential transactions, SHA-256 checksums, replay and torn-tail recovery.
- Atomic transaction validation against collection schemas: required fields, primitive types, unique constraints, check constraints and foreign-key references.
- GALERI schema catalog for users, profiles, sessions, folders, files, storage quotas, media and audit events.
- Consistent snapshot export under one database lock.
- Snapshot backup written to a private temporary file, fsync'ed and atomically renamed.
- Restore validates snapshot format and SHA-256 checksum, and only restores into an empty database.
- Tests cover schema rejection, uniqueness, foreign keys, quota constraints and backup/restore.

## Important limitations

This is **not production-ready**. The index catalog is declarative only; query-planner-backed persistent secondary indexes are not implemented. Equality lookup currently requires scanning. WAL compaction, incremental backup, stale-lock recovery/fencing, crash-kill and multi-process stress testing, schema migration tooling and a security review remain outstanding.

The GALERI API still uses PostgreSQL through the `pg` package. PostgreSQL remains the active source of truth until REICDB passes every release gate and an operator-approved migration is completed. No production data has been switched or migrated by these changes.

## Required next gates

1. Persistent secondary index structures and query planner.
2. WAL rotation/compaction and bounded recovery time.
3. Lock owner identity and safe stale-lock recovery.
4. Crash/restart, multi-process concurrency, backup restore and load testing.
5. Full GALERI data export/import with counts, relationships and checksum reconciliation.
6. Replace SQL repository calls behind a tested REICDB adapter, then API compatibility tests.
7. Security review, operational runbook and explicit production cutover approval.
