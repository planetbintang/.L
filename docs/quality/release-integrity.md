# Pemeriksaan Integritas Rilis PlanetBintang

## Tujuan

`scripts/validate-release-integrity.mjs` menyediakan pemeriksaan statis awal tanpa dependensi pihak ketiga dan tanpa mengubah file. Alat ini membantu menemukan JSON yang tidak valid, referensi `src`/`href` lokal yang hilang pada HTML, penanda konflik merge, serta beberapa pola kredensial yang dikenal.

## Cara menjalankan

Dari root repositori dengan Node.js:

```bash
node scripts/validate-release-integrity.mjs
```

Kode keluar:
- `0`: tidak ada temuan berlevel ERROR.
- `1`: ada temuan ERROR atau pemeriksaan gagal.

## Cakupan saat ini

- Memindai file teks yang relevan di dalam repositori.
- Mengabaikan direktori `.git`, `node_modules`, `.next`, `dist`, `build`, dan `coverage`.
- Memvalidasi sintaks semua file JSON yang ditemukan.
- Memeriksa referensi `src` dan `href` relatif/lokal pada HTML.
- Memeriksa penanda konflik merge.
- Mendeteksi pola private key, token GitHub, dan access key AWS tanpa mencetak nilainya.

## Batasan

- Ini bukan pemindai keamanan menyeluruh dan tidak menggantikan secret scanning provider.
- Referensi CSS `url(...)`, import JavaScript dinamis, route hash aplikasi, dan URL runtime belum diverifikasi.
- Pemeriksaan keberadaan file tidak membuktikan server mengirim MIME type atau route yang benar.
- Path root dipetakan ke root checkout untuk pemeriksaan statis; validasi deployment pada subpath `/.L/` tetap perlu dilakukan terpisah.
- Pola kredensial dapat menghasilkan false positive atau tidak mengenali format rahasia baru.
- Pemeriksaan tidak membuktikan autentikasi, otorisasi, backend, REICDB, unggah media, backup, maupun deployment produksi aman.

## Alur yang disarankan

1. Jalankan pemeriksaan pada branch fitur.
2. Tinjau setiap temuan dan perbaiki hanya setelah penyebabnya dipastikan.
3. Jalankan ulang pemeriksaan dan test proyek yang tersedia.
4. Tinjau diff dan pastikan tidak ada secret dalam commit.
5. Buka pull request ke branch target.
6. Verifikasi workflow untuk SHA PR yang tepat.
7. Lakukan pemeriksaan route pada preview/deployment sebelum rilis.

Jangan menonaktifkan pemeriksaan hanya untuk membuat pipeline hijau. Catat pengecualian dengan alasan, cakupan, dan pemilik yang jelas.
