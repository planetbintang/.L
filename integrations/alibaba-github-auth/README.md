# PLANETBINTANG — GitHub sign-in + Alibaba Cloud RAM

## Batas integrasi
Fitur ini membuat login GitHub ke PLANETBINTANG, lalu menyiapkan gerbang server untuk layanan Alibaba Cloud RAM. Ini **bukan** login federasi ke akun konsol Alibaba Cloud dan tidak mengubah metode login akun Alibaba. GitHub Pages hanya menyajikan file statis; callback OAuth PHP harus berjalan pada hosting/VPS yang mendukung PHP 8.1+, cURL, HTTPS, dan session.

## Deploy
1. Deploy folder `public/` sebagai document root aplikasi PHP pada host backend HTTPS.
2. Buat GitHub OAuth App di GitHub Developer Settings.
3. Isi Authorization callback URL persis sama dengan `GITHUB_REDIRECT_URI`, misalnya `https://auth.example.com/auth/callback`.
4. Set environment variables dari `.env.example` di panel server/secret manager. Jangan commit secret.
5. Pastikan routing server meneruskan path `/auth/*` dan `/api/*` ke `public/index.php` (Apache rewrite/Nginx try_files).
6. Buka `https://AUTH-HOST-ANDA/auth/login` untuk menguji login.

## Keamanan
- OAuth state acak diverifikasi dan session ID diregenerasi setelah login.
- Cookie session Secure, HttpOnly, SameSite=Lax; wajib HTTPS.
- Batasi akses dengan `GITHUB_ALLOWED_LOGINS` (default contoh: `planetbintang`).
- Token GitHub tidak disimpan ke session.
- Kunci Alibaba tidak pernah dikirim ke browser. Gunakan RAM user/role berhak minimum; idealnya gunakan STS/role assumption atau workload identity pada backend dan rotasi kunci.
- Endpoint `/api/alibaba/status` hanya memeriksa keberadaan konfigurasi, bukan menguji API RAM atau membuat kredensial sementara.

## Tahap berikutnya untuk API RAM nyata
Konfigurasikan RAM role dan kebijakan least-privilege untuk tindakan yang dibutuhkan. Implementasikan pemanggilan Alibaba Cloud SDK pada backend, dengan validasi izin aplikasi dan audit log per operasi. Jangan pernah menaruh AccessKey Secret di GitHub, HTML, JavaScript, atau variabel frontend.

## Pengujian
Jalankan `php -l public/index.php`, lalu uji login, callback state salah, akun di luar allowlist, session endpoint, logout, dan status RAM. Gunakan host HTTPS sungguhan untuk uji cookie Secure.
