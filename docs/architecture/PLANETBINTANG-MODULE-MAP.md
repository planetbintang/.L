# Peta Arsitektur dan Modul PlanetBintang
Versi dokumen: 1.0
Branch acuan: `io`
Repositori: `planetbintang/.L`
Diperiksa: 2026-11-15
Status: inventaris awal berbasis struktur repositori; bukan klaim seluruh layanan aktif.

## 1. Prinsip arsitektur

PlanetBintang menggunakan pendekatan modular dengan GitHub Pages sebagai penyaji aset statis. Alur Pages yang terdefinisi pada `.github/workflows/deploy-pages.yml` membangun halaman browser dari sumber REIC melalui `scripts/build-reic-pages.py`, menjalankan pemeriksaan monitor dan katalog, memvalidasi VendorDomain dan integrasi Galeri, lalu mengunggah artefak statis.

- `index.reic` adalah sumber root REIC yang diperiksa oleh workflow build.
- `index.html` adalah entry point HTML yang dipublikasikan.
- `reic-core.reic`, `reic-core.reicjs`, dan `reic-core.reicss` membentuk fondasi REIC browser.
- HTML/CSS/JS lama tetap dipertahankan sampai migrasi per modul diuji.
- GitHub Pages tidak menyediakan autentikasi server, database multi-pengguna, atau operasi berkas perangkat secara otomatis.

## 2. Peta modul aktual

| Modul | Lokasi/entry point yang ditemukan | Peran | Batas integrasi |
|---|---|---|---|
| Root PlanetBintang | `index.reic`, `index.html` | Beranda, navigasi, ruang kerja utama | HTML publik; sumber REIC dibangun saat workflow Pages |
| REIC Core | `reic-core.reic`, `reic-core.reicjs`, `reic-core.reicss` | Lapisan fondasi, registri profil, token dan aktivasi tema | Registri runtime browser; bukan compiler grammar terpisah |
| Control Center | `control-center.js`, `control-center.css`, `CONTROL-CENTER.md` | Operasional dan navigasi kontrol sistem | Fungsi backend bergantung pada integrasi yang tersedia |
| Dashboard | `dashboard.js`, `dashboard.css`, `DASHBOARD-DATA.md` | Dashboard dan data ringkasan | Angka harus berasal dari data aktual, bukan placeholder |
| Galeri utama | `galeri/index.html` | Galeri multimedia publik dan dashboard media | API dikonfigurasi melalui `galeri/api-config.js`; endpoint kosong berarti backend belum terhubung |
| Galeri REIC | `galeri.reic` | Halaman galeri REIC pada root | Jalur berbeda dari `/galeri/`; jangan dianggap satu entry point |
| Galeri backend | `galeri-server/` | Layanan backend Galeri | Validasi CI pada workflow Galeri; deployment backend terpisah |
| VMDESKTOPREIC | `vmdesktopreic/index.html` | Desktop REIC, launcher, File Manager, aplikasi | Runtime berada di direktori VMDESKTOPREIC; fitur server harus diintegrasikan terpisah |
| Aireber | `aireber/index.html`, `aireber/index.reic` | Aplikasi Aireber dan layanan terkait | Memiliki struktur aplikasi tersendiri; cek deployment dan konfigurasi aplikasinya |
| VendorDomain | `vendordomain/` | Domain, DNS, dan fitur pengelolaan domain | Memiliki validator fitur sendiri pada workflow Pages |
| Katalog paket | `bintang/packages/` | Direktori paket REIC dan halaman preview paket | Katalog paket tidak otomatis membuktikan implementasi backend |
| Sistem berkas virtual | `filemanager.reic`, `filemanager.js`, `filemanager.css`, `SYSTEM-ROOT-MAP.md` | Tampilan dan namespace File Manager | Namespace browser tidak setara akses disk perangkat |
| Pencarian | `search-page.js`, `search-page.css` | UI pencarian internal/eksternal | Indeks dan penyedia eksternal harus diperiksa secara terpisah |
| Otomasi | `.github/workflows/`, `automation/` | CI, validasi, dan tugas otomatis | Hak token minimum; publikasi harus melalui gerbang rilis |
| Dokumentasi dan registri | `docs/`, `documentation/`, `SYSTEM-FILE-REGISTRY.md` | Kontrak, panduan, dan inventaris | Dokumen perlu disinkronkan dengan implementasi |

## 3. Alur build dan publikasi

1. Perubahan dibuat pada branch kerja yang disepakati, saat ini `io`.
2. Pemeriksaan sintaks, skema, dan integrasi dijalankan sesuai modul yang berubah.
3. Workflow Pages membangun HTML dari sumber REIC.
4. Workflow menjalankan pemeriksaan monitor, katalog produksi, VendorDomain, dan integrasi statis Galeri.
5. Artefak statis diunggah dan dipublikasikan ke GitHub Pages.
6. Setelah workflow, verifikasi harus mencocokkan HEAD SHA, workflow run, dan URL halaman untuk commit yang sama.

Workflow Pages yang diperiksa: `.github/workflows/deploy-pages.yml`.
Workflow validasi Galeri yang diperiksa: `.github/workflows/galeri-backend-ci.yml`.
Workflow pemeriksaan Control Center yang diperiksa: `.github/workflows/validate-control-center.yml`.

## 4. Kontrak dependensi

- Root page boleh menggunakan stylesheet dan modul bersama, tetapi nama file dan jalur relatif harus tetap valid untuk GitHub Pages.
- Modul aplikasi mandiri (misalnya VMDESKTOPREIC dan Aireber) harus mempertahankan entry point dan dependensi lokalnya.
- Data lintas modul harus menggunakan ID stabil dan skema versi; jangan mengandalkan nama tampilan sebagai primary key.
- Paket di `bintang/packages/` adalah unit katalog. Status paket harus dinilai dari kode dan tes, bukan hanya keberadaan folder atau halaman preview.
- Backend harus memiliki endpoint HTTPS, autentikasi, validasi server, dan kebijakan CORS yang sesuai sebelum disebut terhubung.

## 5. Risiko dan tindak lanjut

| Risiko | Dampak | Tindakan |
|---|---|---|
| Dua entry point Galeri | Perubahan dapat diterapkan ke halaman yang salah | Tentukan target rute sebelum mengubah UI |
| HTML hasil build dan sumber REIC berbeda | Perubahan dapat tertimpa saat deployment | Ubah sumber kanonis, jalankan build, tinjau hasil |
| API Galeri tidak dikonfigurasi | Operasi server tidak tersedia | Tampilkan status belum terhubung dan pertahankan mode demo dengan label |
| Banyak paket katalog | Angka katalog dapat disalahartikan sebagai fitur aktif | Verifikasi kontrak, kode, dan tes setiap paket |
| Aplikasi statis dianggap memiliki backend | Risiko keamanan dan data palsu | Tandai kebutuhan backend dan jangan menyimpan secret di repo |
| File Manager virtual dianggap akses perangkat | Ekspektasi dan izin tidak sesuai | Jelaskan batas browser dan gunakan backend/permission yang sah |

## 6. Aturan perubahan berikutnya

1. Periksa file sumber dan dependensinya sebelum mengedit.
2. Buat perubahan sekecil mungkin dan satu tujuan per commit.
3. Jangan membuat duplikat modul atau mengganti nama massal.
4. Jangan membuat ribuan file placeholder atau angka fitur yang tidak dapat diverifikasi.
5. Tambahkan atau perbarui tes untuk perilaku yang berubah.
6. Simpan bukti hasil validasi dan catat keterbatasan.
7. Jangan menyatakan rilis berhasil sebelum workflow untuk SHA terbaru dan URL Pages diverifikasi.

## 7. Status prompt 181

- [x] Struktur root dan entry point diperiksa.
- [x] Fondasi REIC diperiksa.
- [x] Modul utama dan batas backend dipetakan.
- [x] Workflow build dan validasi dicatat.
- [x] Risiko duplikasi Galeri dan status backend didokumentasikan.
- [ ] Audit seluruh dependensi dan tautan secara otomatis: pekerjaan lanjutan.
- [ ] Verifikasi hasil deployment commit ini: belum dilakukan.
