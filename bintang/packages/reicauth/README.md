# REIC Auth — PlanetBintang

Pratinjau antarmuka login dan registrasi untuk integrasi VMDESKTOPREIC.

## Cakupan UI
- Mode Masuk dan Registrasi yang saling eksklusif.
- Label permanen, autocomplete, validasi email, panjang kata sandi, dan kecocokan konfirmasi.
- Pesan kesalahan terkait kolom, fokus ke kolom pertama yang invalid, dan kontrol tampil/sembunyikan kata sandi.
- Pencegahan submit browser default dan pesan status yang transparan.

## Batas implementasi
Ini hanya antarmuka dan validasi sisi klien. Belum ada endpoint autentikasi, hashing kata sandi, manajemen sesi, pemulihan akun, rate limiting, CSRF protection, atau penyimpanan pengguna. Formulir tidak mengirim atau menyimpan kredensial. Jangan gunakan sebagai autentikasi produksi.

## Prasyarat sebelum produksi
Integrasikan backend tepercaya dengan hashing kata sandi yang kuat, cookie sesi Secure/HttpOnly/SameSite, proteksi CSRF, pembatasan percobaan login, verifikasi email, alur pemulihan akun, audit log aman, dan pengujian keamanan.
