# Audit Prompt 063 — Sistem Galeri

## Cakupan yang ditemukan pada branch `io`
- Halaman publik: `galeri/index.html`; berisi hero, ringkasan, kategori, koleksi foto/video, pencarian, viewer dialog, dan navigasi sidebar responsif.
- Autentikasi pengguna: mode login/registrasi, sesi API, logout, daftar berkas akun, dan upload ke API.
- Pusat admin: `galeri/admin.html`; memiliki login/registrasi, sidebar responsif, statistik API, upload draf, antrean review, publikasi, penyimpanan, audit aktivitas, dan trash/restore.
- Backend: `galeri-server/src/server.mjs`; kontrak PostgreSQL dan storage dijelaskan di `galeri-server/README.md`.
- Kontrak REIC dan pengujian tersedia di `galeri/reic/` dan `galeri-server/test/`.

## Perbaikan Prompt 063
- Memperbaiki `galeri-server/scripts/check-navigation.mjs`: pemeriksaan sebelumnya mencari teks `href=`/`src=` di seluruh HTML, sehingga salah membaca assignment JavaScript `img.src = '../rileon/demo/...'` sebagai atribut asset HTML.
- Pemeriksa sekarang hanya memindai atribut resource pada tag HTML yang relevan (`a`, `img`, `script`, `link`, `source`, dan sejenisnya). Referensi file statis tetap diperiksa; path JavaScript tidak lagi menghasilkan false positive.
- Perubahan dibuat pada branch `io` melalui commit `53bb60568674ecad51b45764d6ecd4adb38d6a12`.

## Kontrol keamanan yang sudah tercakup dalam test sumber
- Registrasi tidak dapat memilih role istimewa sendiri.
- Rute administratif memeriksa role di server.
- Publikasi mensyaratkan status review dan upload yang lengkap.
- Feed publik hanya memuat media published dengan upload selesai.
- Storage privat memakai resolver path terbatas dan pemeriksaan signature MIME untuk media.
- Berkas yang dihapus dapat dipulihkan sebagai draf.
- Viewer mendukung semantik dialog dan keyboard.
- Service worker tidak menyimpan respons API/admin dalam cache publik.

## Status integrasi dan deployment
- `galeri/api-config.js` tetap kosong secara default. Workflow Pages dapat mengisi endpoint dari secret `GALERI_API_URL`; jangan mengisi URL palsu atau memasukkan secret ke berkas publik.
- Backend belum dapat dinyatakan online hanya dari kode repo. Node.js, PostgreSQL, HTTPS API, dan direktori storage RILEMANAJER perlu dipasang pada server.
- CI pada commit `2a4dee3218d8147009fa907ef4ba112a13c234bb` berhasil (`GALERI Backend CI`, run `43638148345`): syntax check lulus dan seluruh 38 tes lulus. Dua tes frontend diselaraskan dengan handler `dataset.action` dan selector DOM yang benar setelah memastikan perilaku soft-delete/restore dan filter foto/video tetap diuji.
- Pages build dan deploy berhasil pada commit `800094f430e4d4e3b234764a62dd796f40fff827` (run `43637615098`). Commit berikutnya memiliki beberapa percobaan deployment yang dibatalkan saat workflow baru masuk; verifikasi publikasi commit terbaru masih diperlukan.
- Uji manual login, registrasi, upload besar, review, publish, soft-delete, restore, dan akses mobile tetap memerlukan backend staging/produksi aktif.

## Keputusan audit
Struktur dan alur inti GALERI sudah tersedia, sehingga tidak dibuat ulang. Prompt 063 berfokus pada pemeriksaan, koreksi validasi navigasi, dan verifikasi CI/deployment. Belum ada klaim bahwa backend GALERI aktif atau bahwa rilis Prompt 063 telah lulus seluruh verifikasi.
