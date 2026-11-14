# PlanetBintang — Peta Integrasi Sistem (Prompt 061)

Tanggal pemeriksaan: 2026-11-15  
Repository: `planetbintang/.L`  
Branch: `io`  
Hosting target: GitHub Pages, root branch `io`

## Tujuan dan aturan perubahan

Dokumen ini mencatat hasil audit integrasi awal untuk Prompt 061. Pekerjaan dilakukan secara kompatibilitas-pertama: gunakan modul yang sudah ada, jangan membuat implementasi kedua untuk fungsi yang sama, jangan mengganti nama massal, dan jangan menyatakan layanan backend aktif hanya karena ada manifest atau antarmuka.

## Peta modul yang teridentifikasi

| Area | Sumber utama yang ditemukan | Batas integrasi |
|---|---|---|
| Root dan navigasi | `index.reic`, `index.html`, `system-navigation.js`, `system-registry.js`, `data/system-registry.json` | Registry memetakan route dan sumber; tidak mengeksekusi kode dari tautan sumber. |
| Dashboard/repositori | `dashboard.js`, `dashboard.css`, `data/repositories.json` | Snapshot repositori adalah data katalog; bukan status real-time semua layanan. |
| File Manager root | `file-manager.js`, `data/trees/`, `SYSTEM-ROOT-MAP.md` | Menelusuri snapshot GitHub dan namespace virtual; bukan akses filesystem perangkat/server. |
| REIC File Manager desktop | `filemanager.js`, `filemanager.reic`, `vmdesktopreic/filemanager-app.js` | Loader desktop dan File Manager root adalah jalur berbeda; jangan disatukan tanpa audit pemanggil. |
| Galeri publik | `galeri/index.html`, `galeri.reic`, `galeri/api-config.js`, aset dalam `galeri/` | Endpoint API default kosong; fungsi server memerlukan backend yang dikonfigurasi. |
| Galeri admin/backend | `galeri/admin.html`, `galeri/dashboard/`, `galeri-server/`, workflow Galeri | Dashboard aplikasi dan workflow backend adalah komponen terpisah; periksa deployment sebelum menganggap backend aktif. |
| Desktop REIC | `vmdesktopreic/index.html`, `desktop.js`, `desktop-runtime.js`, `runtime.reicjs`, `runtime.reicss` | Desktop browser; terminal yang didokumentasikan bersifat lokal/read-only. |
| Data dan registry | `data/system-registry.json`, `data/system-root-map.json`, `data/system-features-manifest.json`, `data/repositories.json` | Gunakan schema/version dan identitas stabil; bedakan manifest dari database transaksional. |
| Otomasi dan build | `scripts/`, `.github/workflows/` | Workflow berjalan di GitHub Actions; file workflow tidak berarti job sedang berjalan. |
| Standar REIC | `REIC-CORE-STANDARD.md`, `REIC-GLOBAL-CODE-STANDARD.md`, `scripts/check-reic-global-standard.py` | Migrasi dilakukan per modul dengan pemeriksaan pasangan sumber dan sintaks. |

## Kontrak root File Manager

Namespace kanonis: `/acct`, `/sys`, `/system_ext`, `/cache`, `/config`, `/media`, dan `/data`. Nama `system_ext` harus digunakan konsisten. Root virtual tidak boleh dipresentasikan sebagai partisi Android atau server yang dapat diakses langsung.

## Ketergantungan dan jalur data

1. `index.reic` adalah sumber dokumen root; `index.html` adalah keluaran yang disajikan GitHub Pages. Perubahan pada keduanya harus mengikuti pipeline yang sudah ada.
2. Navigasi menautkan route ke `data/system-registry.json`; `system-registry.js` memvalidasi registry dan menandai elemen navigasi.
3. Dashboard membaca snapshot repositori; File Manager memakai snapshot dan indeks pohon di `data/trees/`.
4. Galeri memakai `api-config.js` sebagai konfigurasi endpoint. Nilai kosong berarti tidak ada endpoint Galeri yang dikonfigurasi di browser.
5. Desktop REIC memuat modul desktop/runtime sendiri; modul File Manager desktop tidak boleh dianggap sama dengan File Manager root.
6. REIC modules harus mempertahankan pasangan format dan kompatibilitas browser sesuai standar REIC yang ada.
7. Workflow build/deploy berada di `.github/workflows/`; verifikasi publikasi harus mengikat hasil ke SHA commit yang diuji.

## Temuan dan perbaikan Prompt 061

- Ditemukan salah eja `systsm_ext` pada namespace File Manager yang menyebabkan shortcut dan metadata ganda terhadap `system_ext`.
- Perbaikan dilakukan pada `file-manager.js`: komentar, shortcut, dan metadata kini menggunakan satu nama kanonis `system_ext`.
- File Manager root dan File Manager desktop dicatat sebagai dua implementasi berbeda; belum dilakukan penggabungan karena loader dan kontrak runtime berbeda.
- Dashboard, Galeri, desktop, registry, snapshot data, script build, dan workflow telah diidentifikasi sebagai area integrasi.
- Tidak ditemukan `package.json` di root pada pemeriksaan awal; aplikasi root tampak mengandalkan aset browser langsung. Subproyek Galeri memiliki konfigurasi package tersendiri.

## Batas hosting dan keamanan

GitHub Pages menyajikan aset statis. Autentikasi otoritatif, database bersama, upload permanen, hak admin, operasi filesystem perangkat, dan operasi GitHub dengan hak tulis memerlukan backend/API dengan autentikasi dan penyimpanan rahasia di server. Jangan memasukkan token, password, private key, atau data sensitif ke file publik.

## Validasi yang harus dijalankan pada checkout

```bash
node --check file-manager.js
python3 scripts/check-reic-global-standard.py
python3 scripts/check-reic-global-standard.py --json
```

Pemeriksaan tersebut belum dijalankan dari checkout lokal pada sesi audit ini. Perubahan typo di atas bersifat terbatas; hasil workflow dan halaman publik tetap harus diverifikasi terhadap SHA terbaru sebelum dinyatakan rilis.

## Urutan implementasi berikutnya

Prompt 062 → Dashboard Terpadu; Prompt 063 → Galeri; Prompt 064 → File Manager; Prompt 065 → REICDB. Setiap tahap harus diaudit dan diuji sebelum melanjutkan ke tahap berikutnya.
