# PROMPT 031–035 — Indeks Implementasi PlanetBintang

Dokumen ini mengelompokkan lima spesifikasi lanjutan. Setiap dokumen memuat 15 butir kerja dan kriteria penerimaan.

| Prompt | Fokus | Dokumen |
|---|---|---|
| 031 | Fondasi API, kontrak endpoint, keamanan, dan observabilitas | [API Foundation](api/PROMPT-031-API-FOUNDATION.md) |
| 032 | Integrasi REICDB dan gerbang migrasi data | [REICDB Integration](data/PROMPT-032-REICDB-INTEGRATION.md) |
| 033 | Identitas pengguna, sesi, peran, dan otorisasi | [User Identity & Access](identity/PROMPT-033-USER-IDENTITY-ACCESS.md) |
| 034 | Galeri, dashboard admin, unggahan, publikasi, dan penghapusan | [Gallery Content Management](gallery/PROMPT-034-GALLERY-CONTENT-MANAGEMENT.md) |
| 035 | Sinkronisasi data dan repositori yang aman | [Data Synchronization](sync/PROMPT-035-DATA-SYNCHRONIZATION.md) |

## Batas pelaksanaan

- Isi prompt disusun sebagai kelanjutan tematik karena naskah asli prompt 031–035 tidak tersedia dalam konteks kerja ini; dokumen ini bukan salinan verbatim.
- Perubahan pada batch ini berupa dokumentasi spesifikasi. Tidak ada klaim bahwa API, autentikasi, REICDB, penyimpanan Galeri, atau sinkronisasi telah aktif.
- GitHub Pages tetap diperlakukan sebagai hosting statis. Fitur yang memerlukan otorisasi, penyimpanan, atau proses server membutuhkan backend yang sesuai.
- PostgreSQL/Drizzle tidak diganti sebelum migrasi, rekonsiliasi, backup, rollback, dan persetujuan cutover lulus.
- Perubahan dibuat pada branch kerja dan diajukan melalui draft pull request ke `io`; tidak mengubah branch produksi dan tidak memicu klaim deployment.
