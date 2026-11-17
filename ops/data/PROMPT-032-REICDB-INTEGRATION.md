# PROMPT 032 — INTEGRASI REICDB

Status: spesifikasi implementasi dan kriteria penerimaan; bukan bukti fitur telah aktif.

1. Inventarisasi skema dan sumber data yang sudah berjalan sebelum mengubah lapisan penyimpanan.
2. Definisikan REICDB sebagai kontrak akses data yang terdokumentasi, bukan klaim mesin database baru.
3. Petakan entitas, relasi, kunci utama, indeks, dan aturan integritas tiap modul.
4. Pertahankan PostgreSQL dan Drizzle sebagai sumber operasional sampai gerbang migrasi disetujui.
5. Susun adapter REICDB per domain agar modul tidak bergantung pada implementasi penyimpanan.
6. Standarkan operasi baca, tambah, ubah, hapus, transaksi, dan hasil kesalahan.
7. Tetapkan validasi tipe, nullability, batas panjang, dan aturan unik pada lapisan server.
8. Rancang migrasi versi skema dengan skrip maju dan prosedur pemulihan yang dapat diuji.
9. Gunakan migrasi data bertahap dengan pencatatan jumlah baris dan checksum.
10. Uji konsistensi relasi, foreign key, duplikasi, dan data yatim sebelum serta sesudah migrasi.
11. Jangan menghapus tabel atau mengubah sumber utama sebelum verifikasi rekonsiliasi selesai.
12. Batasi akses data berdasarkan peran dan kepemilikan record di server.
13. Tambahkan audit trail untuk perubahan penting tanpa menyimpan rahasia atau data berlebihan.
14. Jalankan uji beban dan uji pemulihan pada salinan data, bukan pada data produksi.
15. Nyatakan cutover selesai hanya setelah hasil uji, backup, rollback, dan persetujuan pemilik sistem terdokumentasi.
