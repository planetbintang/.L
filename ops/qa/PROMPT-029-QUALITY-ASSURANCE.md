# Prompt 029 — Pengujian Sistem dan Quality Assurance

Status: rencana uji dan kriteria penerimaan; belum menyatakan seluruh aplikasi telah lulus pengujian.

1. Susun inventaris fitur, halaman, peran pengguna, dan alur kritis.
2. Turunkan kebutuhan menjadi test case yang dapat diulang dan memiliki hasil harapan.
3. Pisahkan unit test, integration test, end-to-end test, dan pemeriksaan manual.
4. Uji navigasi utama, routing, tautan, dan tampilan halaman kosong/error.
5. Uji tampilan desktop, tablet, dan mobile pada ukuran viewport yang ditentukan.
6. Uji keyboard navigation, focus visibility, label input, dan kontras.
7. Uji login, logout, sesi kedaluwarsa, dan akses tanpa izin pada backend.
8. Uji alur Galeri: daftar, detail, unggah, publikasi, dan penghapusan sesuai izin.
9. Uji File Manager dengan path valid, path tidak valid, file besar, dan tipe file yang ditolak.
10. Uji integritas REICDB: validasi skema, relasi, duplikasi, dan migrasi.
11. Uji kondisi jaringan gagal, timeout, respons API tidak valid, dan retry.
12. Gunakan data uji sintetis; jangan menyalin data pribadi atau secret produksi.
13. Simpan log hasil uji, versi commit, lingkungan, dan bukti kegagalan.
14. Blokir rilis jika terdapat kegagalan kritis pada alur utama atau kontrol keamanan.
15. Jalankan regression test setelah perbaikan dan verifikasi ulang commit kandidat rilis.

## Format laporan uji

| Field | Isi |
|---|---|
| Test ID | ID unik |
| Commit | SHA yang diuji |
| Environment | Development/staging/production |
| Expected | Hasil yang diharapkan |
| Actual | Hasil aktual |
| Status | Pass/Fail/Blocked |
| Evidence | Log atau tangkapan layar |
| Owner | Penanggung jawab |

Jangan menandai test sebagai Pass tanpa eksekusi dan bukti.
