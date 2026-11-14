# Prompt 025 — Roadmap dan Rilis Produksi

Status: kerangka roadmap dan gerbang rilis; tidak menerbitkan atau menggabungkan perubahan secara otomatis.

1. Kelola roadmap berdasarkan hasil pengguna dan risiko, bukan jumlah fitur semata.
2. Kelompokkan pekerjaan menjadi fondasi, integrasi, validasi, staging, dan produksi.
3. Tetapkan pemilik, ruang lingkup, dependensi, kriteria selesai, dan bukti untuk setiap pekerjaan.
4. Hubungkan setiap rilis dengan commit SHA yang tepat.
5. Gunakan pull request untuk review sebelum perubahan masuk branch produksi.
6. Pastikan pemeriksaan wajib dan workflow yang relevan selesai dengan sukses.
7. Tinjau perubahan file, dependensi, keamanan, aksesibilitas, dan kompatibilitas.
8. Uji halaman desktop dan mobile serta alur kritis pada browser.
9. Verifikasi aset, tautan, routing, dan konsol setelah deployment.
10. Untuk GitHub Pages, cocokkan workflow Pages dengan HEAD SHA branch target.
11. Jangan menganggap workflow lama membuktikan commit terbaru telah diterbitkan.
12. Siapkan rollback berbasis commit atau rilis sebelumnya yang tervalidasi.
13. Pastikan backup dan uji restore tersedia untuk perubahan yang menyentuh data.
14. Catat keputusan rilis, persetujuan, risiko tersisa, dan hasil smoke test.
15. Nyatakan rilis produksi hanya setelah semua gerbang wajib lulus dan pemilik menyetujui.

## Gerbang rilis

- G0 — Scope: tujuan, pemilik, dan kriteria penerimaan disepakati.
- G1 — Build: pemeriksaan sintaks, schema, dan workflow lulus.
- G2 — Review: diff dan risiko ditinjau; tidak ada secret atau perubahan destruktif tak disetujui.
- G3 — Staging: alur kritis, akses, responsivitas, dan pemulihan diuji.
- G4 — Production: persetujuan eksplisit, deploy commit yang tepat, dan smoke test.
- G5 — Observe: pantau error, ketersediaan, dan rollback trigger.

## Urutan roadmap awal

1. Lengkapi fondasi data dan kontrak layanan.
2. Validasi inventaris repositori dan sumber metrik.
3. Siapkan backup/restore drill di lingkungan terisolasi.
4. Bangun integrasi infrastruktur pada staging.
5. Jalankan review dan rilis bertahap setelah seluruh gerbang dipenuhi.
