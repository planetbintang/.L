# Prompt 124 — Identitas dan Sesi Aman

## Cakupan perubahan frontend
- Konfigurasi API hanya dibaca dari `window.PB_GALERI_API_URL` pada `galeri/api-config.js`; origin tidak lagi disimpan di localStorage.
- Origin API harus URL absolut, tanpa username/password, query, fragment, atau path tambahan. HTTPS diwajibkan; HTTP hanya diizinkan untuk localhost loopback saat pengembangan.
- Klien hanya menerima rute API internal berawalan `/api/v1/`, menolak redirect fetch, dan tidak mengirim referrer.
- Respons 401/403 mengosongkan state admin lokal, menampilkan layar login, dan meminta autentikasi ulang.
- URL upload wajib HTTPS (kecuali localhost) dan origin-nya harus sama dengan origin API yang telah dikonfigurasi. Cookie tetap dikirim untuk API lintas-origin yang sah; server wajib mengatur CORS secara ketat.

## Kontrak keamanan backend yang wajib dipenuhi
Backend belum ditemukan/terkonfirmasi dalam audit repo; karena itu perubahan ini tidak mengarang endpoint atau mekanisme autentikasi server.
1. Cookie sesi harus dibuat server dengan `HttpOnly; Secure; SameSite=Lax` atau `Strict` sesuai arsitektur. Jangan pernah mengembalikan session token untuk disimpan di JavaScript/localStorage.
2. Terapkan rotasi session ID setelah login/perubahan hak akses, idle timeout dan absolute expiry, invalidasi server-side saat logout, serta penolakan sesi kedaluwarsa.
3. Semua endpoint admin wajib memeriksa autentikasi dan role/permission di server pada setiap permintaan. Pemeriksaan role pada UI hanya untuk pengalaman pengguna, bukan batas keamanan.
4. Untuk operasi yang mengubah data, wajibkan perlindungan CSRF: validasi Origin/Referer yang ketat dan token CSRF yang terikat sesi (misalnya double-submit atau synchronizer token). Jangan mengandalkan CORS sebagai perlindungan CSRF.
5. CORS hanya mengizinkan origin PlanetBintang yang ditetapkan, `Access-Control-Allow-Credentials: true`, dan tidak boleh memakai wildcard origin.
6. Batasi URL upload yang ditandatangani, masa berlaku, metode, ukuran, MIME dan object key; validasi signature berkas di server. Jangan menerima URL upload ke origin lain.
7. Akun demo yang tertanam di HTML bersifat publik dan dapat diketahui siapa pun. Data demo harus tetap non-sensitif dan backend tidak boleh menganggap flag `demoMode` dari browser sebagai kontrol akses.
8. Gunakan HTTPS/HSTS di produksi, rate limiting login/registrasi, pesan kegagalan yang tidak membocorkan keberadaan akun, serta audit login/logout dan perubahan izin.

## Validasi dan batas
- Perubahan statis dilakukan pada `galeri/admin.html`.
- Pencarian kode repo untuk `/api/v1/admin/session`, `PB_GALERI_API_URL`, dan pola backend login/session tidak menemukan implementasi server pada hasil pencarian yang tersedia. Ini bukan bukti mutlak bahwa tidak ada layanan eksternal.
- Belum ada pengujian browser, pengujian integrasi API, verifikasi cookie aktual, atau pengujian CSRF. Backend dan konfigurasi CORS/cookie harus diaudit sebelum produksi.
- Tidak ada secret/token yang ditambahkan. Branch produksi `io` tidak diubah.
