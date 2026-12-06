# 15 Workflow Pemeliharaan Otomatis PlanetBintang

Seluruh workflow berjalan pada branch `io`, dengan jadwal bergilir setiap 20 menit (menit 00–14 pada setiap jam, lalu berulang pada menit 20 dan 40), serta pemicu `push`, `workflow_dispatch`, dan `repository_dispatch` bertipe `planetbintang-system-maintenance`.

| Workflow | Mode |
|---|---|
| Filesystem Builder | `filesystem-builder` |
| File Organizer | `file-organizer` |
| Code Repair Scanner | `code-repair` |
| Code Validator | `code-validator` |
| Feature Builder | `feature-builder` |
| Feature Catalog | `feature-catalog` |
| Module Catalog | `module-catalog` |
| Module Integrator | `module-integrator` |
| Layout Builder | `layout-builder` |
| UI Improvement | `ui-improvement` |
| Accent Designer | `accent-designer` |
| Link & Navigation | `link-navigation` |
| Documentation Builder | `documentation-builder` |
| REIC File Manager | `reic-file-manager` |
| System Orchestrator | `system-orchestrator` |

## Hasil
- Laporan tiap workflow: `automation/reports/maintenance/<mode>.json`.
- Indeks filesystem: `automation/catalogs/filesystem-index.json`.
- Indeks fitur: `automation/catalogs/feature-catalog-index.json`.
- Katalog modul: `automation/catalogs/module-catalog.json`.

## Batas implementasi otomatis
Runner melakukan audit, validasi, pemetaan, dan pembaruan katalog yang dihasilkan. Runner tidak memindahkan atau menghapus file sumber dan tidak menimpa kode aplikasi secara spekulatif. Perbaikan kode/fitur hanya boleh diterapkan melalui task dengan target file yang diizinkan, patch yang dapat ditinjau, dan tes yang lulus. Eksekusi AI coding memerlukan worker AI terautentikasi yang dikonfigurasi terpisah; GitHub Actions tidak memiliki kemampuan AI coding hanya karena workflow dijadwalkan.
