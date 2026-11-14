# GALERI — Keamanan aplikasi dan sesi (Prompt 086)

## 1. Ruang lingkup dan threat model

Aset yang dilindungi: kredensial akun, cookie sesi, data profil, file privat, upload intent, status moderasi/publikasi, konfigurasi API, serta jejak audit.

Ancaman utama:
- pencurian kredensial, credential stuffing, brute force, dan enumerasi akun;
- session fixation, pencurian/replay sesi, CSRF, dan penyalahgunaan sesi setelah logout;
- IDOR/akses lintas pemilik pada file dan operasi moderasi;
- file berbahaya, MIME spoofing, URL upload yang bocor, dan penyalahgunaan storage;
- XSS, kebijakan CSP yang terlalu longgar, dependensi rentan, serta kebocoran secret melalui log/bundle;
- penyalahgunaan API, denial of service, dan kesalahan konfigurasi deployment.

Trust boundary:
1. Browser/GitHub Pages adalah klien publik dan tidak dipercaya.
2. API origin adalah boundary autentikasi, otorisasi, validasi, rate limiting, dan audit.
3. Database/session store menyimpan data otoritatif; akses hanya melalui backend.
4. Object storage privat menerima upload terbatas melalui URL singkat; URL bukan identitas/otorisasi permanen.
5. REICDB dan integrasi eksternal dianggap input tidak tepercaya dan harus memakai schema version serta validasi server.

## 2. Kontrol autentikasi dan sesi — persyaratan backend

### Password
- Hash hanya di server; jangan pernah menyimpan plaintext, reversible encryption, atau mengirim hash ke browser.
- Pilihan utama Argon2id dengan salt acak unik per akun dan parameter biaya yang ditinjau berkala sesuai kapasitas server.
- Jika Argon2id tidak tersedia, gunakan scrypt yang dikonfigurasi kuat; bcrypt hanya untuk kompatibilitas legacy dengan cost yang memadai dan rencana migrasi.
- Jangan membuat algoritme hashing sendiri. Password tidak boleh masuk log, analytics, error report, audit payload, atau telemetry.
- Terapkan pemeriksaan password umum/bocor pada sisi server bila tersedia; jangan memaksakan aturan komposisi yang lemah sebagai pengganti panjang password.

### Cookie dan lifecycle
- Nama cookie target: `__Host-pb_session`; atribut wajib: `Secure; HttpOnly; Path=/; SameSite=Lax` (atau Strict bila alur produk memungkinkan), tanpa atribut `Domain`.
- Cookie hanya diterbitkan melalui HTTPS. Jangan simpan session ID/token di localStorage, sessionStorage, URL, atau DOM.
- Gunakan session ID acak kriptografis, opaque, server-side; rotate setelah login, re-authentication, perubahan hak akses, dan peristiwa keamanan.
- Cabut sesi di server saat logout, reset password, penonaktifan akun, atau insiden.
- Baseline kebijakan yang perlu disetujui operator: idle expiry 30 menit dan absolute expiry 12 jam; aktivitas sensitif dapat meminta autentikasi ulang. Backend boleh menetapkan lebih ketat.
- Jangan memperpanjang sesi hanya berdasarkan request latar belakang tanpa aktivitas pengguna yang sah.

### CSRF, origin, dan otorisasi
- Untuk semua operasi mutasi berbasis cookie, backend wajib memvalidasi token CSRF yang terikat pada sesi, metode HTTP, dan origin tepercaya.
- Validasi `Origin` (fallback `Referer` sesuai kebijakan) terhadap allowlist origin yang tepat; jangan memakai wildcard.
- `SameSite` adalah defense-in-depth, bukan pengganti token CSRF.
- Otorisasi dilakukan per objek dan per tindakan di server. Abaikan accountId/role/owner yang dikirim klien; ambil identitas dari sesi terverifikasi.
- Gunakan least privilege, pemisahan contributor/reviewer/publisher/admin, dan larang self-approval secara default.

## 3. Validasi, error, rate limit, dan audit
- Validasi tipe, panjang, rentang, format, ukuran body, content type, file signature, dan kepemilikan pada server; validasi browser hanya UX.
- Error publik memakai `error` yang aman serta `code` stabil (mis. `AUTH_INVALID_CREDENTIALS`, `CSRF_INVALID`, `RATE_LIMITED`); jangan memuat stack trace, SQL, path internal, token, hash, atau konfigurasi.
- Login/register mengembalikan pesan generik agar tidak mengungkap apakah akun terdaftar.
- Rate limit terdistribusi di backend, minimal per IP/network signal dan identitas akun yang dinormalisasi. Titik awal untuk diuji operator: 5 kegagalan login per akun dalam 15 menit memicu progressive delay/challenge; batas jaringan terpisah dan respons 429 dengan `Retry-After`. Jangan melakukan hard lockout permanen yang memudahkan denial-of-service.
- Tambahkan idempotency untuk mutasi yang dapat diulang dan batas ukuran/body serta timeout eksplisit. Retry hanya untuk operasi aman/idempotent; jangan mengulang mutasi secara buta.
- Audit server-side untuk login/logout, kegagalan autentikasi agregat, rotasi/revokasi sesi, perubahan role, upload, review, publish/unpublish, restore, dan perubahan konfigurasi. Simpan actor dari sesi server, timestamp, resource ID, action, hasil, request ID; jangan menyimpan password, token, cookie, atau isi file.

## 4. Secret management, CSP, dan dependency
- Secret hanya di secret manager/environment backend; jangan letakkan dalam Git, file konfigurasi publik, GitHub Pages bundle, atau log. Rotasi dan pencabutan secret harus terdokumentasi.
- `api-config.js` hanya boleh berisi API origin publik, bukan API key privat atau token.
- CSP dipasang sebagai HTTP response header oleh hosting/API/CDN: mulai dari `default-src 'self'`, batasi `script-src`, `style-src`, `img-src`, `connect-src`, `media-src`, `object-src 'none'`, `base-uri 'self'`, `frame-ancestors 'none'`; sesuaikan berdasarkan inventaris dependensi dan gunakan nonce/hash untuk script inline. Uji Report-Only dahulu. Meta CSP bukan pengganti header penuh, khususnya untuk frame-ancestors.
- Karena halaman saat ini memakai inline script/style, CSP ketat tidak boleh diaktifkan tanpa nonce/hash atau refactor teruji. Jangan menambahkan `unsafe-eval`; hindari `unsafe-inline` sebagai target permanen.
- Audit dependency lockfile dengan tool yang sesuai (mis. `npm audit` bila package-lock tersedia), tinjau advisories, pin versi, update terkontrol, dan simpan bukti hasil. Jangan menambah dependency hanya untuk membuat audit tampak aktif.

## 5. Operasi, kompatibilitas, dan incident response
- GitHub Pages hanya hosting statis; hashing password, cookie HttpOnly, session store, CSRF validation, rate limiting, secret management, CSP response headers, dan audit persistence wajib berjalan di backend/hosting yang sesuai.
- Endpoint API dan payload berversi `/api/v1`; perubahan schema REICDB harus kompatibel atau naik versi, dengan validasi migrasi dan rollback. Jangan mengasumsikan REICDB telah terhubung.
- Kegagalan auth/session/CSRF harus fail closed. Timeout tidak boleh dianggap login berhasil. Retry dengan backoff terbatas hanya pada operasi aman; tampilkan pesan generik dan request ID.
- Incident runbook: (1) triage dan tentukan cakupan; (2) batasi akses/nonaktifkan kredensial atau sesi terdampak; (3) rotasi secret dan cabut token/URL yang bocor; (4) simpan bukti log tanpa menyalin secret; (5) pulihkan dari konfigurasi/backup terverifikasi; (6) uji kontrol dan pantau; (7) catat timeline, dampak, notifikasi yang diwajibkan, dan tindakan pencegahan.
- Prosedur rollback harus mengembalikan konfigurasi deployment sebelumnya tanpa menghidupkan kembali secret/sesi yang telah dicabut.

## 6. Status implementasi dan validasi

Yang diterapkan dalam repositori pada Prompt 086:
- OpenAPI memperjelas cookie sesi target, atribut cookie yang wajib, field error stabil `code` dan `requestId`, CSRF header pada operasi logout, upload intent, deletion, dan workflow, serta respons 429/503 untuk auth.
- Dokumen ini mendefinisikan threat model, trust boundary, kontrol backend, lifecycle sesi, rate limit awal, CSP, audit, secret management, kompatibilitas, dan incident response.
- Regression test memeriksa kontrak dan memastikan tidak ada klaim bahwa kontrol backend telah aktif.

Belum tersedia/terbukti: backend autentikasi, password hashing, cookie issuer, session store/rotation/expiry/revocation, CSRF validator, rate limiter, secret manager, response-header CSP, audit store, dependency lockfile/audit output, dan incident monitoring. Jangan gunakan dokumen kontrak sebagai bukti kontrol produksi aktif.

Kriteria penerimaan Prompt 086: kontrak aman dan test statis tersedia; setiap kontrol yang hanya berupa persyaratan backend ditandai belum aktif; tidak ada secret atau kredensial nyata di repository; tidak ada perubahan produksi.
