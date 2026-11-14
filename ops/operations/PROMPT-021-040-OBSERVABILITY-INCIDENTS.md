# OBSERVABILITAS, OPERASI, DAN RESPONS INSIDEN

Status: sistem tata kelola dan rancangan penguatan. Belum menyatakan kontrol runtime telah aktif.

1. Definisikan SLI untuk ketersediaan, latensi, tingkat error, keberhasilan alur kritis, dan integritas sinkronisasi.
2. Tetapkan SLO hanya setelah baseline dan kebutuhan bisnis disepakati; jangan mengarang persentase ketersediaan.
3. Gunakan log JSON terstruktur dengan timestamp, service, environment, request ID, severity, dan versi aplikasi.
4. Redaksi password, token, session ID, private key, isi file privat, dan data pribadi dari log.
5. Gunakan metrics untuk request rate, latency percentile, error rate, queue depth, job retry, dan storage usage.
6. Tambahkan tracing lintas API, database, storage, dan worker bila arsitektur mendukungnya.
7. Buat dashboard operasional yang menampilkan sumber, waktu pembaruan, dan status freshness setiap metrik.
8. Atur alert berdasarkan dampak pengguna dan ambang yang telah diuji; hindari alert dari data stale.
9. Siapkan runbook untuk login gagal massal, upload gagal, storage penuh, sinkronisasi macet, database tidak sehat, dan deployment gagal.
10. Setiap insiden memiliki incident commander, pencatat waktu, ruang komunikasi, severity, dan pemilik tindakan.
11. Gunakan prosedur triage, containment, eradication, recovery, dan post-incident review.
12. Jaga bukti insiden dengan akses terbatas dan jangan menyalin secret atau data pengguna ke laporan publik.
13. Uji backup restore, failover, retry worker, dan rollback melalui latihan terjadwal di lingkungan nonproduksi.
14. Catat akar masalah, dampak, durasi, deteksi, mitigasi, dan tindakan pencegahan tanpa menyalahkan individu.
15. Hubungkan alert dan status operasional dengan commit SHA serta deployment yang sedang berjalan.
