# REIC Autonomous Development

## Kapabilitas

Workflow `.github/workflows/reic-autonomous-session.yml` menjalankan sesi AI coding berbatas waktu (maksimal 350 menit per eksekusi). Hasil tiap task dan checkpoint disimpan sebagai commit di branch `io`, sehingga sesi berikutnya dapat melanjutkan antrean.

## Persiapan wajib

1. Tambahkan repository secret `AI_API_KEY` berisi API key penyedia model yang kompatibel dengan endpoint Chat Completions.
2. Tambahkan repository variable `AI_MODEL` dengan nama model yang tersedia.
3. Opsional: `AI_API_URL` untuk base URL penyedia kompatibel. Default: `https://api.openai.com/v1`.
4. Isi antrean `automation/queue/tasks.jsonl` dengan satu objek JSON per baris.
5. Jalankan Actions > REIC Autonomous Development Session pada branch `io`.

## Format task

Setiap baris harus memuat `id`, `title`, `prompt`, dan `files` (daftar path file yang boleh diubah oleh task tersebut).

```json
{"id":"REIC-0001","title":"Contoh tugas","prompt":"Audit dan perbaiki satu komponen yang disebutkan di sini.","files":["path/komponen.js"]}
```

Jangan memasukkan instruksi tanpa target file yang jelas. Worker hanya boleh menulis ke path yang terdaftar pada task dan menolak area workflow serta direktori state/queue/audit. Respons AI wajib berupa JSON dengan `summary` dan `files` berisi konten file lengkap. JavaScript diperiksa dengan `node --check`, JSON diparse sebelum commit.

## Kelanjutan dan transparansi

- `automation/state/checkpoint.json`: ID task selesai, task terakhir, dan file yang berubah.
- `automation/reports/session-<run-id>.json`: ringkasan hasil, kegagalan, dan antrean tersisa.
- Setiap task yang berhasil disimpan sebagai commit tersendiri; checkpoint juga dikomit.
- Sesi baru melewati task yang sudah tercatat selesai dan meneruskan task berikutnya.
- Artefak workflow menyediakan salinan laporan dan checkpoint untuk pemeriksaan.

## Batas operasional

GitHub-hosted runner bukan proses abadi: satu sesi dibatasi maksimal 350 menit dan dapat dihentikan oleh batas platform, kegagalan jaringan, kuota API, atau pembatalan. Jalankan sesi baru untuk melanjutkan. Notifikasi selesai dapat diatur melalui pengaturan notifikasi GitHub Actions; workflow ini menyimpan laporan dan artefak, bukan mengirim email/pesan eksternal secara otomatis.

Workflow tidak membuat prompt 1–250 atau 1–1500 secara fiktif. Masukkan hanya prompt yang benar-benar tersedia dan telah ditinjau ke antrean. Tidak ada jaminan pembuatan ratusan miliar/triliunan baris kode; sasaran sistem adalah perubahan yang diperlukan, terukur, dapat diuji, dan dapat dipelihara.
