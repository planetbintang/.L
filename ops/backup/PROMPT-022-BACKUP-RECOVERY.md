# Prompt 022 — Backup dan Pemulihan Data

Status: runbook dan kriteria pemulihan; belum menjalankan backup produksi atau memindahkan data.

1. Inventarisasi sumber data, pemilik, klasifikasi, ukuran, dan kebutuhan retensinya.
2. Bedakan backup database, metadata REICDB, file media, konfigurasi, dan artefak rilis.
3. Tetapkan Recovery Point Objective (RPO) dan Recovery Time Objective (RTO) per layanan setelah disetujui pemilik.
4. Gunakan backup terenkripsi dan kontrol akses least-privilege.
5. Simpan kunci enkripsi terpisah dari media backup.
6. Jangan memasukkan token, kata sandi, private key, atau secret mentah ke dalam arsip.
7. Catat waktu backup, sumber, versi skema, ukuran, checksum, dan status verifikasi.
8. Gunakan checksum SHA-256 untuk mendeteksi perubahan atau kerusakan berkas.
9. Simpan salinan terpisah dari lingkungan produksi sesuai kebijakan retensi.
10. Terapkan retensi harian, mingguan, dan bulanan hanya setelah kapasitas serta kebijakan disetujui.
11. Uji pemulihan pada lingkungan terisolasi sebelum menyatakan backup dapat dipulihkan.
12. Verifikasi jumlah record, ownership, referensi file, dan checksum setelah restore.
13. Dokumentasikan urutan pemulihan dan dependensi layanan.
14. Catat setiap percobaan restore, hasil, durasi, dan tindakan koreksi.
15. Larang penghapusan sumber lama sampai hasil restore diterima dan persetujuan cutover diberikan.

## Runbook pemulihan

1. Deklarasikan insiden dan tetapkan operator penanggung jawab.
2. Hentikan perubahan yang dapat memperburuk kerusakan; pertahankan bukti audit.
3. Pilih backup tervalidasi berdasarkan waktu pemulihan yang disetujui.
4. Pulihkan ke lingkungan terisolasi, bukan langsung menimpa produksi.
5. Jalankan pemeriksaan checksum, jumlah record, akses pemilik, dan fungsi aplikasi.
6. Minta persetujuan pemilik layanan sebelum cutover.
7. Pantau layanan setelah pemulihan dan simpan laporan insiden.

Tidak ada backup otomatis yang diklaim aktif hanya karena dokumen ini tersedia.
