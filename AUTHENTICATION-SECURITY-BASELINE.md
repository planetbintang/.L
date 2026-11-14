# Fondasi Login, Registrasi, dan Sesi PlanetBintang

Status dokumen: spesifikasi implementasi dan kontrol keamanan. Dokumen ini bukan bukti bahwa autentikasi produksi sudah aktif.

## Hasil audit

- Repositori pusat dipublikasikan melalui GitHub Pages (hosting statis).
- Berkas halaman utama tidak menunjukkan alur login/registrasi produksi yang dapat diverifikasi.
- Paket `bintang/packages/reicauth` dan `reicsession` saat ini berupa halaman katalog/preview paket, bukan layanan autentikasi aktif.
- Tidak ditemukan integrasi server autentikasi yang dapat dibuktikan dari pemeriksaan ini.

## Prompt 011 — Registrasi

1. Registrasi produksi harus dikirim ke endpoint backend melalui HTTPS.
2. Validasi browser hanya untuk kenyamanan; backend wajib mengulang semua validasi.
3. Normalisasi nama pengguna dan alamat email sebelum memeriksa keunikan.
4. Terapkan panjang minimum/maksimum, karakter yang diizinkan, dan pesan kesalahan yang aman.
5. Verifikasi kepemilikan email sebelum akun dapat digunakan untuk tindakan sensitif.
6. Jangan mengungkap apakah email tertentu telah terdaftar melalui pesan publik.
7. Jangan pernah menyimpan kata sandi dalam teks biasa, log, atau snapshot repositori.
8. Backend menyimpan hash kata sandi menggunakan algoritma khusus password seperti Argon2id atau bcrypt dengan parameter yang sesuai.
9. Terapkan pembatasan laju, deteksi penyalahgunaan, dan perlindungan pendaftaran otomatis.
10. Persetujuan syarat dan privasi harus eksplisit dan dapat diaudit.

## Prompt 012 — Login dan registrasi terpisah

- Gunakan rute dan judul halaman yang berbeda untuk login dan registrasi.
- Sediakan tautan perpindahan yang jelas antara kedua halaman.
- Gunakan label input yang selalu terlihat, pesan kesalahan yang terhubung ke input, dan fokus keyboard yang jelas.
- Pesan kegagalan login harus generik dan tidak membocorkan keberadaan akun.
- Jangan menampilkan kontrol admin sebelum server mengonfirmasi sesi dan hak akses.
- Gunakan stylesheet `auth-foundation.css` sebagai lapisan presentasi; integrasikan ke markup autentikasi setelah endpoint backend tersedia.

## Prompt 013 — Akun demo

- Akun demo hanya boleh tersedia pada lingkungan pengujian yang ditandai jelas.
- Kredensial demo yang pernah digunakan dalam percakapan atau kode publik harus dianggap tidak rahasia dan tidak boleh dipakai untuk produksi.
- Demo tidak boleh memperoleh hak admin produksi.
- Jangan hardcode kata sandi, token, atau role admin pada JavaScript, HTML, atau berkas JSON publik.
- Untuk produksi, nonaktifkan akun demo dan endpoint simulasi melalui konfigurasi server, bukan sekadar menyembunyikan tombol.

## Prompt 014 — Pengelolaan sesi

- Gunakan cookie sesi `HttpOnly`, `Secure`, dan `SameSite` yang sesuai.
- Hindari menyimpan access token, refresh token, atau kredensial sesi di `localStorage` atau `sessionStorage`.
- Terapkan rotasi ID sesi setelah login/perubahan hak akses, masa kedaluwarsa idle dan absolut, serta pencabutan sesi saat logout.
- Lindungi operasi yang mengubah data dari CSRF.
- Validasi sesi dan hak akses pada setiap endpoint terlindungi.
- Terapkan pembatasan percobaan login dan alur pemulihan akun yang aman.

## Prompt 015 — Batas GitHub Pages

GitHub Pages tidak menjalankan endpoint server rahasia. Form HTML atau JavaScript saja tidak dapat menyediakan autentikasi aman, akun bersama, sesi server, ataupun otorisasi admin. Integrasi produksi memerlukan backend tepercaya atau penyedia identitas yang dikonfigurasi dengan benar.

## Kriteria penerimaan sebelum produksi

- [ ] Endpoint registrasi dan login tersedia melalui HTTPS.
- [ ] Hash kata sandi dan verifikasi email ditangani backend.
- [ ] Cookie sesi aman, rotasi, kedaluwarsa, dan pencabutan telah diuji.
- [ ] Role admin diperiksa server-side untuk setiap tindakan admin.
- [ ] Akun demo terisolasi dan nonaktif di produksi.
- [ ] Rate limit, CSRF, validasi server, dan pemulihan akun diuji.
- [ ] Tidak ada rahasia atau kredensial dalam aset publik.
- [ ] Uji akses anonim, pengguna biasa, admin, logout, dan sesi kedaluwarsa berhasil.

## Berkas

- `auth-foundation.css`: gaya dasar untuk formulir autentikasi yang konsisten dan responsif.
- Dokumen ini: batas arsitektur, persyaratan backend, dan daftar penerimaan.
