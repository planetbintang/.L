# REICDB — experimental engine foundation

REICDB is the intended PlanetBintang-native database target for GALERI. This directory documents the migration and the experimental engine boundary.

## Implemented in this phase

- `src/reicdb/engine.mjs`: an isolated append-only write-ahead-log (WAL) prototype.
- `test/reicdb.test.mjs`: tests for batch commits, reopen/replay, aborted callbacks, deletion, torn-tail recovery, checksum rejection and writer-lock exclusion.
- The WAL uses versioned transaction envelopes, sequential commit numbers, SHA-256 checksums and an fsync before a transaction is reported committed.
- Reads and writes reload the WAL under an exclusive directory lock so separate processes do not silently use stale in-memory state.

## Explicit limitations

This is an experimental foundation, **not a production database engine** and not connected to the GALERI API. It does not yet provide indexed query planning, schema/foreign-key enforcement, snapshots/compaction, lock-owner crash recovery, backup/restore tooling, bounded WAL growth, online migrations, or a production-grade concurrency and security review. A stale lock after process termination requires operator inspection; it must not be deleted automatically.

The GALERI API still uses PostgreSQL through the `pg` package. PostgreSQL remains the only active source of truth. Do not route user, session, media or quota writes to this prototype.

## Next engineering gates

1. Define typed collection schemas, constraints and secondary indexes.
2. Add safe snapshot creation, WAL rotation and verified restore.
3. Add process-crash tests, kill/restart tests and multi-process stress tests.
4. Define stale-lock recovery with owner identity and race-safe fencing.
5. Build a migration/export/import/reconciliation tool for the actual GALERI schema.
6. Implement an adapter behind the existing repository interface and run full API compatibility tests.
7. Conduct security review and obtain explicit operator approval before any production cutover.

The engine status in `galeri/reic/reicdb.reic` remains `not-yet-implemented` for production purposes. A prototype file is not equivalent to a complete native database engine.
