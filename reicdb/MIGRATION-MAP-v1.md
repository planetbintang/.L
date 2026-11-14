# REICDB migration mapping v1

## Current source evidence
Branch ini memuat Drizzle/PostgreSQL schema di aireber/db/schema.ts, termasuk fs_nodes, projects, chat_sessions, kata_custom; tabel BIOS; tabel REIC Kamus; serta tabel AIREBER untuk akun, sesi, file, pengaturan, audit, kuota, penggunaan, dan paket.
Riwayat SQL migration tetap dipertahankan sebagai sumber kebenaran sampai migrasi disetujui.

## Proposed mapping
| Source group | REICDB recordType | Owner scope |
|---|---|---|
| fs_nodes | filesystem.node | project/system policy |
| projects | project | project owner |
| chat_sessions | chat.session | authenticated owner |
| kata_custom | reic.component | creator or shared catalog |
| bios_devices | identity.device | restricted identity service |
| bios_sessions | identity.session | device owner |
| bios_audit | audit.identity | append-only restricted |
| reic_kamus_users | identity.user | restricted identity service |
| reic_kamus_sessions | identity.session | user owner |
| reic_kamus_records | kamus.record | user owner |
| reic_kamus_settings | user.settings | user owner |
| reic_kamus_audit | audit.user | append-only restricted |
| aireber_users | aireber.user | restricted identity service |
| aireber_sessions | identity.session | user owner |
| aireber_files | filesystem.file | user owner |
| aireber_settings | user.settings | user owner |
| aireber_audit | audit.user | append-only restricted |
| aireber_usage | billing.usage | user owner |
| aireber_plans | billing.plan | system-managed catalog |

## Conversion rules
- Preserve source primary keys as legacyId metadata during transition; generate stable REICDB IDs independently.
- Preserve unique constraints and foreign-key relationships as explicit indexes/references.
- Convert timestamps to UTC ISO-8601 without changing the represented instant.
- Keep password hashes and session token hashes in restricted identity collections only; never export raw credentials.
- Do not migrate expired/revoked sessions as active sessions.
- Preserve audit event order and timestamps; mark imported events with source system and migration batch.
- Validate file path normalization and owner/path uniqueness before import.
- Never publish migrated private records into GitHub Pages JSON snapshots.

## Reconciliation report required
Each batch records source table, target collection, source count, imported count, rejected count, duplicate count, source checksum, target checksum, and validation timestamp. A batch is not accepted if counts or checksums differ without an approved exception.

No live migration, database cutover, deletion, or provider replacement is performed by this documentation.
