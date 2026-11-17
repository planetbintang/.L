# PROMPT 035 — SINKRONISASI DATA DAN REPOSITORI

Status: spesifikasi implementasi dan kriteria penerimaan; bukan bukti fitur telah aktif.

1. Inventarisasi sumber data, tujuan sinkronisasi, pemilik, frekuensi, dan arah aliran data.
2. Tentukan sumber kebenaran untuk setiap entitas agar sinkronisasi tidak menimpa data utama.
3. Gunakan identitas record stabil dan kunci idempotensi untuk mencegah duplikasi.
4. Definisikan strategi konflik: prioritas sumber, versi, timestamp tepercaya, atau antrean review.
5. Gunakan checkpoint dan cursor agar proses dapat dilanjutkan setelah kegagalan.
6. Batasi batch, ukuran payload, dan concurrency untuk menjaga kestabilan layanan.
7. Validasi skema dan izin sebelum data masuk ke sistem tujuan.
8. Catat status queued, running, succeeded, failed, dan retrying beserta alasan aman.
9. Terapkan retry dengan exponential backoff dan batas percobaan; hindari retry tanpa akhir.
10. Gunakan dead-letter queue atau daftar gagal untuk item yang membutuhkan pemeriksaan manual.
11. Bandingkan jumlah record, checksum, dan sampel isi setelah sinkronisasi.
12. Jangan menyinkronkan secret, token, kredensial, atau file privat ke repositori publik.
13. Untuk GitHub, gunakan token berizin minimum di secret CI; jangan pernah menulis token ke log.
14. Uji sinkronisasi dua arah, konflik edit, duplikasi, timeout, pemulihan, dan pemutaran ulang.
15. Jalankan pertama kali dalam mode dry-run; aktifkan perubahan nyata setelah laporan rekonsiliasi disetujui.
