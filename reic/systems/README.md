# REIC Systems 01–10 — Physical Component Layout

All ten system folders contain ten or more physical files. Each folder uses the requested REIC file families:
- `.reic`: system contract and operating policy
- `.reicss`: UI tokens and component presentation
- `.reicjs`: executable JavaScript adapters and diagnostics
- `.reicdb`: JSON-compatible record schemas and event structures
- `.reicg`: JSON-compatible component topology and workflow graph

## System map

| ID | System | Primary responsibility |
|---|---|---|
| 01 | REIC Autonomous Engine | Sessions, task queue, progress and resumable execution |
| 02 | REIC Development Orchestrator | Plans, dependency order, priority and worker assignment |
| 03 | RILE IRC System | Channels, messages, access, moderation and delivery |
| 04 | RILEMANAGER | File storage, indexing, metadata, versions and transactions |
| 05 | REIC Execution Engine | Allowlisted handlers, task context and bounded execution |
| 06 | REIC State Persistence | Revisions, snapshots, checkpoints, migration and restore |
| 07 | REIC Workflow Engine | Definitions, scheduling, state transitions and compensation |
| 08 | REIC Dependency Engine | Graph registry, topological order, cycle detection and impact |
| 09 | REIC Integrity Engine | Inventory, SHA-256 manifests, verification and drift |
| 10 | REIC Recovery Engine | Checkpoints, retry policy, rollback, restore and journal |

## Runtime integration

The JavaScript service implementations are in the sibling `reic/<system>/` directories. The shared runtime integration is in `reic/platform/master-runtime.mjs`. Custom extensions are source/configuration artifacts and are not automatically loaded by Node.js; use the JavaScript adapters or a registered parser/loader for them.

## Verification

Run from the repository root with Node.js 22:

```sh
node --test tests/reic-platform-*.test.mjs
```

The GitHub Actions workflow `.github/workflows/reic-platform-tests.yml` runs this test command when platform or platform-test files change. A successful source commit alone does not imply that the workflow has passed.
