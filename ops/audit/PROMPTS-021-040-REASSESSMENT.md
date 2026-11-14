# AUDIT ULANG PEMBANGUNAN PROMPT 021–040

Status: sistem tata kelola dan rancangan penguatan. Belum menyatakan kontrol runtime telah aktif.

1. Audit ini mencakup lima batch: 021–025, 026–030, 031–035, dan 036–040; semua PR terkait saat pemeriksaan masih terbuka dan berstatus draft.
2. Seluruh empat batch yang diperiksa menambahkan dokumen spesifikasi saja; tidak ada bukti pada patch tersebut bahwa fitur runtime telah dibangun atau diuji.
3. Prompt 021–025 mengatur analitik, backup, repositori, infrastruktur, dan rilis; kekurangannya adalah belum ada inventaris live dan bukti operasional yang terhubung.
4. Prompt 026–030 mengatur keamanan, performa, SEO, QA, dan dokumentasi; kekurangannya adalah belum ada hasil scan, benchmark, test report, atau bukti indeksasi.
5. Prompt 031–035 mengatur API, REICDB, identitas, Galeri, dan sinkronisasi; kekurangannya adalah belum ada kontrak API aktif, backend terverifikasi, atau hasil migrasi.
6. Prompt 036–040 mengatur File Manager, VMDESKTOPREIC, OS MEDIA VM, pencarian, dan integrasi; kekurangannya adalah belum ada verifikasi implementasi browser dan uji lintas modul.
7. Semua status fitur harus menggunakan tiga keadaan: planned, implemented-unverified, dan verified; dokumen spesifikasi tidak boleh dihitung sebagai implemented.
8. Setiap pekerjaan harus memiliki owner, lokasi kode, dependensi, acceptance criteria, bukti pengujian, dan commit SHA.
9. Prioritaskan keamanan dan batas backend sebelum membangun alur autentikasi, upload, admin, dan akses repositori privat.
10. Prioritaskan audit route dan base path GitHub Pages sebelum menyatukan navigasi dan deep link modul.
11. Pertahankan PostgreSQL/Drizzle sampai adapter REICDB lulus uji kompatibilitas, integritas data, performa, backup, dan rollback.
12. Bangun API dan autentikasi pada backend yang terpisah; jangan mensimulasikan keamanan server-side hanya dengan JavaScript browser.
13. Satukan sistem komponen melalui kontrak desain, dokumentasi sumber, status kesiapan, dan test coverage; jangan mengklaim jumlah komponen tanpa bukti.
14. PR #66, #67, #74, dan #80 masing-masing tertinggal dari branch `io` pada saat audit; lakukan rebase atau buat ulang PR dari HEAD terbaru sebelum review/merge.
15. Jangan merge atau deploy batch dokumentasi sebagai tanda fitur selesai; tutup audit hanya setelah seluruh deliverable runtime memiliki bukti dan persetujuan.
