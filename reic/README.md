# REIC AutoBuilder

REIC AutoBuilder is the controlled build foundation for PlanetBintang.

## Current automated stage

- Enumerates tracked files in the current repository using Git's index.
- Excludes dependency/build directories and sensitive path names.
- Classifies HTML/HTM as REIC candidates, CSS as REICSS, JS/MJS/CJS as REICJS, and DB/SQLite as REICDB.
- Writes `reic-index/manifest.json` and `reic-index/build-queue.json`.
- Preserves every original file. Candidate conversions are plans only; they are not renamed, copied, executed, or deployed automatically.

## Build stages

1. Inventory and classify.
2. Resolve duplicate candidates by content hash and dependency graph.
3. Convert one bounded batch at a time into isolated REIC output.
4. Run syntax, reference, asset, and regression checks.
5. Publish reviewed output and retain a rollback manifest.

## Cross-repository scope

The first runner inventories the checked-out repository only. Private repositories outside this checkout must be explicitly added through an authorized GitHub App/PAT connection in a future multi-repository runner. Credentials must be stored as GitHub Actions secrets and must never be written into the manifest or browser code.

## Run locally

```sh
node scripts/reic-autobuilder.mjs
```

## Automation

GitHub Actions runs on manual dispatch, pushes to `io`, and a weekly schedule. The manifest and build queue are uploaded as an artifact for review. The workflow does not commit generated files, change source files, or deploy code.


## REIC systems catalog

The platform is organized as 20 bounded systems. Physical component contracts and schemas are stored in `reic/systems/`.

- 01–10: autonomous engine, development orchestrator, RILE IRC, RILEMANAGER, execution, state persistence, workflow, dependency, integrity, and recovery.
- 11–20: AI Developer, Architecture Intelligence, Code Generator, Code Refactoring, Self Testing, Self Repair, AI Research Engine, Knowledge Engine, Task Intelligence, and Autonomous Scheduler.

Systems 11–20 each contain ten typed component artifacts: two `.reic`, two `.reicss`, two `.reicjs`, two `.reicdb`, and two `.reicg` files. These artifacts define contracts, UI tokens, planning/validation adapters, schemas, and graphs. Custom extensions require an explicit loader; they are not automatically executable by Node.js. Current adapters are safe planning/validation scaffolds, not autonomous code writers or shell runners.

See [REIC Systems 01–10](systems/README.md) and [REIC Systems 11–20](systems/README-11-20.md).
