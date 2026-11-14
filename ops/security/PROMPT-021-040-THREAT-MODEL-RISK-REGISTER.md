# THREAT MODEL DAN REGISTER RISIKO PLATFORM

Status: sistem tata kelola dan rancangan penguatan. Belum menyatakan kontrol runtime telah aktif.

1. Petakan aset utama: akun, sesi, media, metadata, repositori, konfigurasi, secret, dan data transaksi.
2. Identifikasi trust boundary antara browser publik, backend, database, object storage, GitHub, dan layanan pihak ketiga.
3. Modelkan ancaman spoofing, tampering, repudiation, information disclosure, denial of service, dan privilege escalation.
4. Untuk Galeri, uji unggahan file berbahaya, MIME spoofing, malware, file terlalu besar, dan akses lintas pemilik.
5. Untuk File Manager, uji path traversal, symlink abuse bila relevan, IDOR, dan operasi destruktif tanpa izin.
6. Untuk identity, uji brute force, credential stuffing, session fixation, CSRF, reset-token replay, dan privilege escalation.
7. Untuk API, uji broken object-level authorization, mass assignment, injection, rate-limit bypass, dan replay.
8. Untuk REICDB, uji tenant/data isolation, migrasi parsial, data corruption, schema drift, dan rollback.
9. Untuk sinkronisasi, uji token bocor, replay event, konflik data, duplicate delivery, dan sumber yang tidak tepercaya.
10. Untuk pencarian, cegah kebocoran dokumen privat melalui indeks, cache, snippet, dan hasil yang dapat ditebak.
11. Untuk desktop browser, cegah XSS melalui konten komponen, jendela modal, hasil pencarian, dan nama berkas.
12. Gunakan least privilege, allowlist, validasi server, output encoding, secure headers, dan secret rotation sebagai mitigasi.
13. Catat severity, likelihood, impact, mitigasi, residual risk, owner, dan tanggal retest untuk setiap temuan.
14. Temuan kritis dan tinggi harus diperbaiki atau diblokir sebelum produksi; jangan menerima pengecualian tanpa persetujuan eksplisit.
15. Lakukan threat-model review ulang ketika menambah endpoint, integrasi pihak ketiga, penyimpanan file, atau model peran baru.
