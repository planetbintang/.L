# Prompt 145 — Galeri dan Media

Tanggal: 2026-11-14  
Repositori: `planetbintang/.L`  
Branch: `io`

## Hasil audit

Audit dilakukan pada `galeri/index.html`, `galeri/admin.html`, `galeri-server/src/server.mjs`, `galeri-server/src/storage-path.mjs`, skema REIC GALERI, dan pengujian frontend/backend.

Fondasi alur media ternyata sudah tersedia sebelum Prompt 145 diterapkan:

- Galeri publik berada di `galeri/index.html`; dashboard administrasi terpisah di `galeri/admin.html`.
- Backend hanya menyajikan media dengan `status='published'` dan `uploaded_at IS NOT NULL` pada feed dan endpoint konten publik.
- Upload media dibatasi `MAX_UPLOAD_BYTES` (default 50 MiB), MIME allowlist, ukuran metadata, ukuran byte aktual, dan pemeriksaan signature konten JPEG/PNG/GIF/WebP/MP4/WebM/QuickTime.
- Storage key dibuat server dan diselesaikan di dalam root privat oleh `resolveStoragePath`; segmen traversal, path absolut, backslash, NUL, dan segmen malformed ditolak.
- Alur status mendukung draft, review, published, archived, dan deleted. Publish mensyaratkan review dan upload lengkap.
- Penghapusan menggunakan soft-delete; pemulihan mengembalikan konten sebagai draft. Penghapusan permanen tidak tersedia.
- Admin memiliki konfirmasi sebelum menghapus; galeri publik tidak mengambil konten deleted.
- Form admin memiliki kolom alt text; galeri publik menggunakan alt text dengan fallback judul.
- Gambar menggunakan lazy loading; video memakai preload none sampai dibuka.
- Sampel galeri ditandai secara eksplisit sebagai DEMO dan tidak disamakan dengan unggahan pengguna.

## Perubahan Prompt 145

Perubahan terukur dilakukan pada `galeri/index.html` dan `galeri-server/test/frontend.test.mjs`.

1. Menambahkan status feed publik yang aksesibel melalui `role=status` dan `aria-live=polite`.
2. Jika API belum dikonfigurasi, halaman menyatakan bahwa koleksi DEMO adalah sampel dan bukan konten pengguna.
3. Jika feed berhasil dimuat, halaman menyatakan jumlah konten server yang diterbitkan.
4. Jika feed berhasil tetapi kosong, halaman membedakan keadaan kosong dari kegagalan koneksi dan menjelaskan bahwa sampel DEMO bukan publikasi pengguna.
5. Jika feed gagal, halaman memberi pesan kegagalan yang terlihat; kartu DEMO tetap berlabel sampel.
6. Menambahkan pengujian kontrak frontend untuk empat keadaan tersebut.

Tidak ada unggahan pengguna, metadata, file media, status publikasi, atau isi direktori galeri yang diubah. Tidak ada backend produksi yang dinyalakan atau deployment server yang dilakukan.

## Commit

- Feed publik dan status UI: `7aa5e0e5897af139f73cc2d62ad2ae9d4a9ccba7`
- Pengujian keadaan feed: `9c1fec6e46d90177ea6b36ff65029c6a3aefc612`

## Pengujian dan deployment

- Perubahan dan pengujian telah disimpan pada branch `io` dan dibaca kembali.
- GitHub Actions `GALERI Backend CI` untuk SHA pengujian terdeteksi `pending` saat pemeriksaan.
- GitHub Pages untuk SHA pengujian `9c1fec6e46d90177ea6b36ff65029c6a3aefc612` berakhir `cancelled`; deployment untuk perubahan aplikasi ini belum berhasil diverifikasi. Workflow Pages untuk HEAD dokumentasi terbaru `95d784d62b6475532e8fe5863dbd67852849f245` masih `queued` saat pemeriksaan.
- Workflow `create-500-repositories.yml` kembali berstatus `failure` pada SHA pengujian. Workflow tersebut tidak dijalankan ulang dan tidak diubah.
- Pengujian browser nyata, upload ke server aktif, alur publikasi nyata, dan pemulihan data produksi belum dilakukan.
- README backend menyatakan API/PostgreSQL/storage perlu dipasang pada server; kode di branch tidak membuktikan API GALERI sudah online.

## Kesimpulan

Prompt 145 diterapkan sebagai perbaikan status feed publik dan pengujian, karena sebagian besar kontrol keamanan dan workflow media sudah tersedia. Galeri publik tetap terpisah dari administrasi, sampel DEMO dibedakan dari konten pengguna, dan konten yang belum published tidak dipromosikan sebagai konten publik. Status CI dan Pages masih harus diverifikasi pada SHA yang sama sebelum menyatakan rilis berhasil.
