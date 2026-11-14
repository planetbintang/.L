# REICDB Migration 0001 — Core Registry

- ID: `0001_core_registry`
- Version: 1
- Status: specification only; apply through an explicit migration runner after backup.
- Reversible: yes, for a newly created local database with no dependent data.

## Stores / logical tables

### `records`
- Primary key: `id`
- Indexes: `entity`, `updatedAt`, `deletedAt`
- Payload: REICDB Core Record envelope.

### `settings`
- Primary key: `key`
- Stores non-secret user interface preferences only.
- Never store passwords, access tokens, refresh tokens, session identifiers, or API secrets.

### `migration_log`
- Primary key: `version`
- Fields: `name`, `appliedAt`, `checksum`.

## Migration behavior

1. Read current database version and migration log.
2. Verify the expected prior version.
3. Create missing stores and indexes in the IndexedDB upgrade transaction.
4. Record the migration version only after successful schema creation.
5. Abort the transaction on any error.
6. Never silently delete or rewrite user records.
7. Before destructive changes, export a backup and require explicit confirmation.

## Rollback

For version 1, rollback is only permitted when the database is empty or a verified export exists. Drop the local database only after the user explicitly confirms data loss.
