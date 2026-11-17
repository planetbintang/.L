# GALERI Backend — REIC Server

Backend Node.js 20 + PostgreSQL untuk akun GALERI dan penyimpanan berkas privat PlanetBintang. Skema data memakai kontrak .reic; runtime yang menjalankan API saat ini adalah Node.js, bukan interpreter REIC native.

## Status

Kode dan konfigurasi instalasi berada di branch io. Ini belum berarti server sudah online. GitHub Pages hanya menyajikan frontend statis; API, PostgreSQL, dan penyimpanan harus dipasang pada server PlanetBintang.

## Integrasi RILEMANAJER

GALERI menggunakan mesin penyimpanan bersama `rilemanajer/core/storage-engine.mjs` melalui API streaming dan pembacaan stream. Database PostgreSQL tetap menjadi sumber otoritatif untuk identitas, kepemilikan, kuota akun, audit, dan status publikasi.

- Root kanonis: `RILEMANAJER_STORAGE_ROOT=/srv/planetbintang/rilemanajer/data`.
- Namespace fisik GALERI: `<RILEMANAJER_STORAGE_ROOT>/galeri/`.
- Indeks namespace: `<RILEMANAJER_STORAGE_ROOT>/.index/galeri/`; installer menyiapkan izin tulis khusus user service `galeri` tanpa mengambil alih indeks namespace lain.
- Media: `galeri/media/{userId}/{mediaId}`; file privat: `galeri/data/{userId}/{fileId}`.
- Nilai lama `RILEMANAJER_STORAGE_ROOT=/srv/planetbintang/rilemanajer/data/galeri` tetap didukung: server menormalkannya ke parent `data` sehingga path objek lama tetap sama dan tidak dipindahkan.
- `GALERI_STORAGE_DIR` hanya fallback kompatibilitas filesystem langsung. Konfigurasi baru harus memakai root RILEMANAJER kanonis.
- Upload menggunakan `putObjectStream()`: ukuran aktual, batas maksimum, panjang metadata, signature media, indeks checksum, dan penulisan atomik diperiksa sebelum objek menjadi terlihat.
- Pembacaan konten memakai `createObjectReadStream()`; penghapusan kompensasi memakai `deleteObject()`. Objek lama yang belum memiliki indeks tetap dapat dibaca melalui path namespace yang sama.
- PostgreSQL tetap mengunci kuota akun dan mencatat `uploaded_at`; jika transaksi kuota gagal, objek dan indeks yang baru dibuat dibersihkan.
- Draft/review/archived tetap privat; feed publik hanya mengirim media published dengan upload lengkap.
- Proses systemd berjalan sebagai user `galeri`; direktori namespace harus dapat ditulis user tersebut dan berada di luar web root.

Tidak ada migrasi atau penghapusan objek lama pada integrasi ini. File key dan layout fisik yang telah digunakan oleh GALERI dipertahankan; RILEMANAJER menambahkan indeks metadata dan menjadi satu-satunya jalur upload/baca baru ketika root kanonis dikonfigurasi.

## Komponen

- src/server.mjs: REST API akun, sesi, profil, metadata file, upload, dan download.
- schema/galeri.reic: migrasi PostgreSQL idempoten untuk users, roles, sessions, files, storage quotas, audit events, dan media workflow.
- scripts/set-role.mjs: provisioning peran admin/editor/member setelah akun dibuat.
- deploy/galeri.service: unit systemd dengan user service terpisah.
- deploy/nginx-galeri.conf: reverse proxy HTTPS.
- deploy/install.sh: instalasi dependensi, skema, dan service setelah konfigurasi server siap.
- .github/workflows/galeri-backend-ci.yml: pemeriksaan otomatis kode dan kontrak frontend.

## Instalasi pada server PlanetBintang

Persyaratan: Linux dengan systemd, Node.js 20+, PostgreSQL 14+, Nginx, domain API milik PlanetBintang, sertifikat TLS, dan akses administrator.

1. Checkout/salin branch io ke /opt/planetbintang; pastikan folder aplikasi berada di /opt/planetbintang/galeri-server.
2. Buat database dan role khusus aplikasi. Contoh (jalankan sebagai administrator PostgreSQL dan ganti password):
   ```sql
   CREATE ROLE galeri_app LOGIN PASSWORD 'GANTI_DENGAN_SECRET_KUAT';
   CREATE DATABASE planetbintang OWNER galeri_app;
   ```
3. Salin .env.example ke /etc/planetbintang/galeri.env. Isi DATABASE_URL, RILEMANAJER_STORAGE_ROOT=/srv/planetbintang/rilemanajer/data/galeri, ALLOWED_ORIGINS=https://planetbintang.github.io, COOKIE_SECURE=true, dan nilai rahasia yang benar. Jangan commit file env.
4. Pastikan path penyimpanan berada di partisi data REIC dan di luar web root. Jalankan sudo bash deploy/install.sh dari folder aplikasi. Script membuat namespace `media/` dan `data/`, mengatur kepemilikan user service, menerapkan schema, memasang dependensi produksi, dan mengaktifkan galeri.service.
5. Setelah akun pemilik dibuat melalui register, jalankan `set -a; source /etc/planetbintang/galeri.env; set +a; node scripts/set-role.mjs email-pemilik@domain.tld admin` dari direktori backend. Tambahkan editor dengan argumen role `editor`. Perintah ini harus dijalankan operator server yang memiliki akses DATABASE_URL.
6. Ganti api.example.com dan path sertifikat pada deploy/nginx-galeri.conf, aktifkan konfigurasi Nginx, lalu validasi dengan nginx -t dan reload Nginx.
7. Uji https://NAMA-DOMAIN-API/api/v1/health. Hasil yang diharapkan: JSON status: ok dan storage.provider: RILEMANAJER.
8. Pada halaman GALERI, masukkan origin HTTPS API pada konfigurasi akun/penyimpanan jika diminta, lalu uji register/login dan unggah berkas kecil.

Catatan: direktori RILEMANAJER dan database harus berada pada server REIC yang sama untuk adapter filesystem tahap ini. Jangan mengaktifkan dua service dengan akses tulis tanpa koordinasi. Domain API dan frontend GitHub Pages berbeda situs; uji cookie sesi pada browser Android serta desktop. Untuk konsistensi lintas-browser, gunakan frontend dan API pada domain situs yang sama jika memungkinkan.

## Deploy melalui GitHub Actions (opsional)

Workflow manual berada di .github/workflows/galeri-backend-deploy.yml dan hanya berjalan jika input confirm_production disetujui. Siapkan environment GitHub bernama production dan secrets berikut sebelum menjalankan workflow: GALERI_SSH_HOST, GALERI_SSH_USER, GALERI_SSH_PRIVATE_KEY, GALERI_SSH_KNOWN_HOSTS (host key yang sudah diverifikasi), dan GALERI_API_HEALTH_URL (URL HTTPS lengkap ke /api/v1/health). Akun SSH harus memiliki sudo non-interaktif untuk memasang service. File .env dan data database tidak dikirim dari GitHub. Workflow akan mengirim source, menjalankan installer, lalu memeriksa endpoint health. Jangan menyalakan workflow sebelum database, file environment, TLS, dan host key sudah disiapkan.

## Metadata aksesibilitas dan GALERI PWA

- Metadata media mendukung `alt_text` untuk deskripsi visual yang dibaca teknologi bantu. Kolom ditambahkan secara idempoten dengan nilai default kosong agar record lama tetap kompatibel.
- Form upload admin menerima teks alternatif maksimal 300 karakter; frontend publik memakai teks alternatif tersebut dan menggunakan judul sebagai fallback.
- GALERI menyediakan `manifest.webmanifest`, ikon SVG, dan service worker untuk app shell publik.
- Service worker tidak menyimpan respons `/api/` maupun halaman `admin.html`; data akun, sesi, audit, dan konten privat tetap di luar cache offline.
- Video grid memakai `preload=none`; metadata video baru diminta ketika pengguna membuka viewer. Gambar memakai lazy loading dan asynchronous decoding.

## Batas penyimpanan privat

Storage key wajib berupa segmen relatif yang dibatasi karakter alfanumerik, titik, garis bawah, dan tanda hubung. Segmen kosong, `.`, `..`, path absolut, backslash, dan NUL ditolak sebelum akses filesystem. Resolver ini memperkuat pemeriksaan containment; direktori root tetap harus dimiliki user service dan berada di luar web root. Hindari symlink yang dapat mengarah keluar dari direktori data.

## API v1

- GET /api/v1/health
- POST /api/v1/register — email, password (min. 12 karakter), displayName
- POST /api/v1/login — membuat sesi HttpOnly
- POST /api/v1/logout
- GET /api/v1/me (termasuk role)
- GET /api/v1/admin/session — sesi admin/editor dan permission
- GET /api/v1/admin/media; POST /api/v1/admin/media — daftar/buat media
- PUT /api/v1/admin/media/:id/content — unggah berkas konten
- POST /api/v1/admin/media/:id/review — kirim draf ke antrean review
- POST /api/v1/admin/media/:id/publish — persetujuan Admin dan publikasi
- POST /api/v1/admin/media/:id/unpublish|archive|feature|delete|restore — kontrol Admin; delete memakai soft-delete dan restore mengembalikan konten sebagai draft
- GET /api/v1/admin/media/:id/content — preview privat untuk Admin/Editor
- GET /api/v1/admin/activity — audit trail
- GET /api/v1/public/media — hanya media published dengan upload lengkap
- GET /api/v1/public/media/:id/content — konten publik yang sudah diterbitkan
- PUT /api/v1/profile
- GET /api/v1/files
- POST /api/v1/files — membuat metadata dan memperoleh uploadUrl
- PUT /api/v1/files/:id/content — upload raw body
- GET /api/v1/files/:id/content — unduh file milik akun sendiri

Frontend memakai credentials: include. Upload dilakukan dalam dua tahap: buat metadata, lalu kirim byte file ke uploadUrl. API membatasi kepemilikan file per akun.

## Keamanan sebelum produksi publik

- Jangan membuka registrasi publik sebelum verifikasi email, reset password, rate limiting, CSRF/origin protections yang sesuai, dan pemantauan abuse disiapkan.
- Tambahkan pemindaian malware/jenis berkas, kebijakan retensi, backup database + storage, dan uji pemulihan.
- Batasi ukuran upload di aplikasi dan reverse proxy; storage harus privat.
- Gunakan secret manager atau file environment dengan izin terbatas.
- Pantau log systemd dan rotasi sesi yang kedaluwarsa.
- Upload awal belum menyediakan folder CRUD, sharing, preview transcoding, penghapusan permanen, maupun sinkronisasi File Manager global. Konten yang dihapus dari dashboard memakai soft-delete dan dapat dipulihkan sebagai draf.

## Peran dan alur publikasi

Registrasi umum selalu membuat akun dengan role `member`; klien tidak dapat memilih atau menaikkan perannya sendiri. Operator server mempromosikan akun setelah identitas pemilik diverifikasi:

```bash
set -a; source /etc/planetbintang/galeri.env; set +a
node scripts/set-role.mjs pemilik@domain.tld admin
node scripts/set-role.mjs editor@domain.tld editor
```

- **Admin:** kelola semua konten, menyetujui review, publish/unpublish, arsipkan, dan pilih sorotan.
- **Editor:** buat dan unggah konten, simpan draft, kirim ke review; tidak dapat mem-publish atau mengubah role.
- **Member:** akun penyimpanan biasa; tidak memiliki akses dashboard admin.

Alur wajib: `draft → review → published`. Konten tidak bisa dipublikasikan sebelum upload lengkap dan status review. Endpoint publik menjalankan query dengan filter `status='published' AND uploaded_at IS NOT NULL`; berkas draft/review/archived tidak memiliki jalur baca publik. File disimpan di root RILEMANAJER di luar web root, sedangkan PostgreSQL menyimpan metadata dan status publikasi.

Sesudah deploy kode, migrasi `schema/galeri.reic` dijalankan installer. Untuk produksi, siapkan backup PostgreSQL dan direktori data RILEMANAJER, batasi izin direktori, aktifkan TLS, lalu uji peran Admin/Editor dan feed publik sebelum membuka dashboard kepada tim.


## Standar REIC GALERI

Kontrak sistem GALERI berada di `galeri/reic/` dan menjadi sumber deklaratif untuk arsitektur, komponen, workflow, dan batas keamanan:

- `system.reic`: modul, runtime adapter, storage dan release gates.
- `components.reic`: registry komponen antarmuka REIC dan aturan UX.
- `workflow.reic`: state machine publikasi dan alur upload.
- `security.reic`: matriks hak akses, batas keamanan, serta prasyarat produksi.

Berkas kontrak menggunakan JSON valid dengan namespace REIC agar dapat divalidasi otomatis dan diproses tooling. Validator `scripts/check-reic-contract.mjs` dijalankan oleh `npm run check`; CI gagal bila modul inti, komponen, transisi publikasi, atau pembatasan role tidak sesuai. React/TypeScript dan Node.js tetap merupakan adapter runtime aktif saat ini. Mengganti nama source menjadi ekstensi REIC saja tidak akan mengubah runtime menjadi interpreter REIC native.

## Target database: REICDB

REICDB is now the approved PlanetBintang database target and its contract is defined in `galeri/reic/reicdb.reic`. The native engine, Node.js driver, import tooling, and production cutover are not implemented yet. The current GALERI backend still imports `pg` and uses PostgreSQL; this is intentionally retained as the source of truth until migration gates pass. Do not remove PostgreSQL or claim REICDB is active before engine tests, data reconciliation, API compatibility tests, backup/restore verification, and an approved rollback-capable cutover.

See `reicdb/README.md` for the implementation sequence and safety requirements.
