# PROMPT 033 — SISTEM PENGGUNA DAN AKSES

Status: spesifikasi implementasi dan kriteria penerimaan; bukan bukti fitur telah aktif.

1. Definisikan siklus pengguna: pendaftaran, verifikasi, login, logout, pemulihan, penonaktifan, dan penghapusan.
2. Pisahkan identitas pengguna, profil, kredensial, sesi, dan peran menjadi konsep data yang jelas.
3. Validasi email dan data profil di server; jangan mempercayai nilai dari browser.
4. Simpan kata sandi hanya dalam bentuk hash adaptif yang kuat dengan salt unik.
5. Gunakan cookie sesi HttpOnly, Secure, dan SameSite sesuai kebutuhan aplikasi.
6. Rotasi ID sesi setelah login dan perubahan hak akses; cabut sesi saat logout atau reset kredensial.
7. Definisikan peran minimum seperti pengunjung, anggota, editor, dan administrator berdasarkan kebutuhan nyata.
8. Periksa izin pada setiap operasi server; role di localStorage tidak boleh menjadi dasar otorisasi.
9. Pastikan akun demo tidak otomatis memperoleh hak administrator di lingkungan produksi.
10. Tambahkan verifikasi email dan alur pemulihan akun dengan token sekali pakai yang kedaluwarsa.
11. Batasi percobaan login dan berikan respons pemulihan yang tidak membocorkan keberadaan akun.
12. Catat aktivitas keamanan seperti login gagal, perubahan peran, dan pencabutan sesi.
13. Sediakan pengaturan persetujuan, ekspor, koreksi, dan penghapusan data sesuai kebijakan privasi.
14. Uji eskalasi hak akses, akses lintas pengguna, CSRF, session fixation, dan pemulihan akun.
15. Dokumentasikan kebutuhan backend; halaman statis GitHub Pages tidak dapat menjamin autentikasi server-side sendiri.
