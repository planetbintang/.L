# Audit Prompt 063 — Sistem Galeri

## Cakupan yang ditemukan pada branch `io`
- Halaman publik: `galeri/index.html`; berisi hero, ringkasan, kategori, koleksi foto/video, pencarian, viewer dialog, dan navigasi sidebar responsif.
- Autentikasi pengguna publik: mode login/registrasi terpisah, sesi API, logout, daftar berkas akun, dan upload ke API.
- Pusat admin: `galeri/admin.html`; memiliki login/registrasi, sidebar yang dapat diciutkan, ringkasan statistik API, upload draf, antrean review, publikasi, penyimpanan, aktivitas audit, dan berkas terhapus/pemulihan.
- Backend: `galeri-server/src/server.mjs`; kontrak PostgreSQL dan storage dijelaskan pada `galeri-server/README.md`.
- Kontrak REIC tersedia di `galeri/reic/`; test tersedia di `galeri-server/test/`.

## Kontrol keamanan yang sudah diuji melalui test sumber
- Registrasi tidak dapat memilih role istimewa sendiri.
- Rute administratif memeriksa role di server.
- Publikasi mensyaratkan status review dan upload yang lengkap.
- Feed publik hanya memuat media published dengan upload selesai.
- Penyimpanan media berada di luar web root dan signature MIME diperiksa.
- Berkas yang dihapus dapat dipulihkan sebagai draf.
- Viewer memiliki semantik dialog dan dukungan keyboard.
- Service worker tidak menyimpan respons API/admin dalam cache publik.

## Batas dan pekerjaan lanjutan
- `galeri/api-config.js` masih mengosongkan URL API secara default. Alamat HTTPS API produksi harus disediakan melalui konfigurasi deployment yang aman.
- README backend menyatakan server Node.js, PostgreSQL, Nginx, dan storage harus dipasang pada server PlanetBintang; keberadaan kode di GitHub bukan bukti backend sudah online.
- Uji CI untuk commit branch saat audit masih berjalan/pending; hasil akhirnya harus diperiksa sebelum menyatakan Prompt 063 lulus.
- Uji manual login, registrasi, upload besar, review, publish, soft-delete, restore, dan akses mobile tetap diperlukan terhadap server staging/produksi yang aktif.

## Keputusan audit
Struktur dan alur inti Galeri sudah tersedia di repo; tidak dibuat ulang agar tidak merusak alur backend yang ada. Fokus berikutnya adalah menyelesaikan verifikasi CI dan menguji koneksi backend nyata. Belum ada klaim bahwa layanan backend sudah aktif.
