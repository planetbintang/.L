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


## REIC systems catalog 21–30 — Infrastructure & Storage

- 21 PlanetBintang File System — directory and file operations in `.L/`.
- 22 REIC Database Engine — operational data and transaction schemas.
- 23 REIC Asset Engine — image, animation, video, icon, and digital asset metadata.
- 24 REIC Version Control — history, snapshots, diffs, and work versions.
- 25 REIC Backup Engine — backup, verification, and restore workflows.
- 26 REIC API Gateway — authenticated and policy-governed API access.
- 27 REIC Integration Engine — authorized application and service connectors.
- 28 REIC Network Engine — network policy and connectivity observability.
- 29 REIC Device Connectivity — permitted browser/device interfaces.
- 30 REIC Infrastructure Monitor — health, capacity, and utilization monitoring.

Each system has ten physical component files in `reic/systems/`: contracts, styles, JavaScript planning/validation adapters, JSON Schemas, and component/workflow graphs. See [Systems 21–30](systems/README-21-30.md). Adapters are scaffolds and do not perform I/O until authorized runtime integrations are implemented and tested.


## REIC systems catalog 31–40 — Digital Products & Services

- 31 PlanetBintang Web Engine — integrated website build and runtime workflows.
- 32 REIC Application Engine — web and digital application generation.
- 33 VMDESKTOPREIC OS — desktop application and work environment.
- 34 OS MEDIA VM — digital media management and distribution.
- 35 PlanetBintang Search Engine — internal and authorized external search.
- 36 PlanetBintang Gallery Engine — visual asset collections and publication.
- 37 VendorDomain Engine — domain, DNS, SSL, hosting, and related services.
- 38 REIC Document Engine — document creation, management, and publication.
- 39 REIC Content Publishing — content review and publishing lifecycle.
- 40 PlanetBintang Service Engine — user-facing digital service workflows.

Each system now has twenty physical component artifacts (ten original system artifacts plus ten additional presentation components). See [Systems 31–40](systems/README-31-40.md) and the [searchable REIC Systems 31–40 Dashboard](presentation/31-40/index.html). The dashboard is a local catalog; it does not imply that external services are live. These are scaffolds until runtime integrations, permissions, and tests are completed.


## REIC systems catalog 41–50 — Control, Security & Growth

- 41 REIC Security Engine — authentication and access protection.
- 42 REIC Permission Engine — user and application authorization.
- 43 REIC Audit Engine — traceable action and change records.
- 44 REIC Quality Assurance — quality gates before release.
- 45 REIC Deployment Engine — controlled production promotion and rollback.
- 46 Reserved — not specified; intentionally unassigned.
- 47 REIC Monitoring & Alert — health and failure notifications.
- 48 REIC Resource Management — CPU, memory, storage, and service capacity.
- 49 PlanetBintang Administration Engine — ecosystem configuration and operations.
- 50 PlanetBintang Evolution Engine — evaluation-led continuous improvement.

Each of the nine specified systems (41–45 and 47–50) now has twenty physical component artifacts: ten original files plus ten additional presentation components. See [Systems 41–50](systems/README-41-50.md) and the [searchable Systems 41–50 Dashboard](presentation/41-50/index.html). System 46 remains reserved. These are scaffolds until privileged runtime adapters, security controls, and tests are integrated.


## Runtime integration 31–50

The executable integration layer is in [reic/integration/31-50](integration/31-50/README.md). It provides deny-by-default authorization, hash-chained audit events, safe artifact parsing, quality and deployment gates, a service registry, resource budgets, and an integration hub. External services remain disconnected until explicit adapters and credentials are configured and tested.


## Unified REIC Web Application

The integrated REIC control surface is published at `https://planetbintang.github.io/.L/reic/`. It is additive to the existing AutoBuilder, `reic/systems/` artifacts, and presentation dashboards.

- `index.html` loads the REIC application.
- `system.reic` maps existing PlanetBintang applications, the 50 core REIC systems, and the 50 continuation runtimes.
- `catalog.reicdb` holds the component catalog, core system catalog, and continuation stage registry.
- `system.reicss` is fetched and mounted by the browser loader to avoid relying on custom-extension MIME types.
- `runtime.reicjs` loads the 50 existing continuation `runtime.js` modules, provides searchable catalogs, exposes the stage 29 generator and stage 30 orchestrator controls.
- `generator.reicg` is the generator profile loaded during application boot.

The REIC page distinguishes "file runtime loaded" from "backend operational". The browser generator downloads a generated `.reic` artifact locally. The stage 30 queue is session-local. Repository writes, persistent databases, authentication, external integrations, privileged execution, and automatic production deployment still require authorized backend services and separate verification.
