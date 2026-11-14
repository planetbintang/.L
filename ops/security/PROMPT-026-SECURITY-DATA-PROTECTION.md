# Prompt 026 — Keamanan Sistem dan Perlindungan Data

Status: standar keamanan dan rencana validasi; bukan bukti bahwa audit keamanan atau proteksi runtime telah aktif.

1. Inventarisasi aset, data, endpoint, integrasi, dan pemilik sistem.
2. Klasifikasikan data menjadi publik, internal, rahasia, dan sangat rahasia.
3. Terapkan prinsip least privilege pada seluruh peran dan integrasi.
4. Jangan menyimpan password, token, private key, atau secret di frontend maupun repositori.
5. Simpan password menggunakan algoritma hashing password yang sesuai di backend tepercaya.
6. Gunakan cookie sesi HttpOnly, Secure, dan SameSite sesuai arsitektur autentikasi.
7. Lakukan pemeriksaan otorisasi admin pada server untuk setiap operasi terlindungi.
8. Jangan memperlakukan akun demo sebagai akun administrator produksi.
9. Validasi input pada server; lakukan encoding output untuk mencegah injeksi dan XSS.
10. Terapkan proteksi CSRF pada alur berbasis cookie sesuai kebutuhan.
11. Terapkan rate limiting dan pembatasan percobaan autentikasi pada endpoint sensitif.
12. Catat peristiwa keamanan tanpa merekam kredensial, token, atau payload sensitif.
13. Tetapkan proses rotasi secret, pencabutan sesi, dan penanganan kebocoran.
14. Jalankan pemindaian dependensi dan pemeriksaan konfigurasi sebelum rilis.
15. Tutup temuan kritis/tinggi dan dokumentasikan risiko tersisa sebelum produksi.

## Kriteria penerimaan

- Matriks peran dan izin tersedia.
- Tidak ada secret terdeteksi pada aset publik.
- Jalur admin diuji dengan pengguna tanpa izin dan harus ditolak.
- Sesi, logout, kedaluwarsa, dan pencabutan akses diuji.
- Temuan keamanan memiliki tingkat risiko, pemilik, dan status perbaikan.

Jangan mengklaim autentikasi produksi aman sebelum backend, sesi, dan otorisasi benar-benar diuji.
