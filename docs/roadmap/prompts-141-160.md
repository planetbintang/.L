# ROADMAP PEMBANGUNAN PLANETBINTANG — PROMPT 141–160

Target repositori: planetbintang/.L  
Target branch: io  
Prinsip: perubahan kecil, kompatibel dengan sistem lama, dapat diuji, tanpa data contoh yang menyamar sebagai data produksi.

## PROMPT 141 — Audit struktur dan baseline
1. Petakan struktur root dan direktori aplikasi yang benar-benar ada.
2. Catat entry point HTML, CSS, dan JavaScript.
3. Identifikasi modul yang dimuat lebih dari sekali.
4. Periksa referensi aset lokal yang tidak ditemukan.
5. Inventarisasi file JSON dan validitas sintaksnya.
6. Catat workflow GitHub Actions yang aktif.
7. Periksa konsistensi path relatif untuk GitHub Pages.
8. Identifikasi konfigurasi yang bergantung pada root domain.
9. Jangan menghapus file hanya karena tampak tidak digunakan.
10. Tandai duplikasi sebelum mengusulkan konsolidasi.
11. Catat risiko kompatibilitas browser mobile.
12. Pisahkan temuan terverifikasi dari dugaan.
13. Simpan baseline dalam dokumentasi.
14. Tentukan pemeriksaan regresi minimum.
15. Selesaikan audit sebelum perubahan lintas modul.

## PROMPT 142 — Standarisasi REIC
1. Tetapkan konvensi penamaan komponen REIC.
2. Dokumentasikan ekstensi REIC yang benar-benar digunakan.
3. Pisahkan struktur, gaya, logika, dan metadata.
4. Tetapkan aturan impor antarkomponen.
5. Cegah deklarasi komponen global yang bertabrakan.
6. Gunakan namespace untuk modul baru.
7. Sediakan metadata versi komponen.
8. Validasi properti wajib sebelum render.
9. Tangani properti opsional dengan nilai aman.
10. Pastikan komponen memiliki label aksesibel.
11. Pastikan komponen dapat digunakan dengan keyboard.
12. Sediakan keadaan loading, kosong, dan gagal.
13. Hindari dependensi eksternal yang tidak diperlukan.
14. Dokumentasikan contoh penggunaan yang dapat diuji.
15. Jangan mengklaim jumlah komponen yang belum tersedia.

## PROMPT 143 — Fondasi REICDB
1. Inventarisasi penyimpanan IndexedDB yang sudah ada.
2. Identifikasi nama database dan object store aktual.
3. Dokumentasikan skema dan versi database.
4. Tetapkan migrasi skema yang berurutan.
5. Jangan menghapus database lama secara otomatis.
6. Validasi data sebelum transaksi tulis.
7. Gunakan transaksi untuk perubahan yang saling terkait.
8. Tangani kegagalan quota browser.
9. Tangani blocked dan versionchange pada koneksi.
10. Sediakan jalur pemulihan data lokal.
11. Bedakan data lokal dan data server.
12. Jangan menyimpan kata sandi dalam teks biasa.
13. Hindari menyimpan token rahasia di localStorage.
14. Uji pembacaan data setelah migrasi.
15. Dokumentasikan batas sinkronisasi antarperangkat.

## PROMPT 144 — RILE MANAJER dan File Manager
1. Pertahankan navigasi root seluruh repositori.
2. Pastikan pemilihan repositori tidak mengubah data sumber.
3. Validasi path sebelum meminta daftar isi.
4. Tampilkan status folder kosong secara jelas.
5. Bedakan path tidak ditemukan dan akses ditolak.
6. Sediakan breadcrumb yang dapat digunakan keyboard.
7. Pastikan pencarian bekerja pada item yang termuat.
8. Jelaskan batas pencarian snapshot lokal.
9. Filter ekstensi tanpa menyembunyikan file penting.
10. Escape nama file sebelum ditampilkan sebagai HTML.
11. Jangan mengeksekusi isi file yang dipratinjau.
12. Batasi ukuran file saat membuka editor.
13. Tampilkan SHA dan sumber data bila tersedia.
14. Sediakan keadaan offline dan gagal jaringan.
15. Uji tampilan desktop serta perangkat seluler.

## PROMPT 145 — Galeri dan media
1. Audit halaman galeri dan modul dashboard admin.
2. Pertahankan pemisahan tampilan publik dan administrasi.
3. Validasi tipe berkas gambar berdasarkan konten bila memungkinkan.
4. Batasi ukuran unggahan sesuai konfigurasi.
5. Normalisasi nama file dan cegah path traversal.
6. Tampilkan pratinjau sebelum publikasi.
7. Pisahkan status draft, published, dan deleted.
8. Sediakan konfirmasi untuk penghapusan.
9. Gunakan soft delete bila penyimpanan mendukungnya.
10. Pastikan item terhapus tidak tampil di galeri publik.
11. Sediakan keadaan galeri kosong dan gagal memuat.
12. Gunakan teks alternatif yang sesuai.
13. Terapkan lazy loading untuk koleksi panjang.
14. Uji alur unggah, publikasi, dan pemulihan.
15. Jangan menganggap sampel sebagai konten pengguna.

## PROMPT 146 — Registrasi dan autentikasi
1. Audit alur registrasi dan login yang tersedia.
2. Pisahkan formulir registrasi dan login.
3. Validasi input di sisi klien dan server.
4. Jangan menganggap validasi klien sebagai keamanan.
5. Gunakan penyedia autentikasi tepercaya bila tersedia.
6. Simpan sesi dengan mekanisme aman.
7. Jangan menyimpan kata sandi mentah.
8. Terapkan pembatasan percobaan login di sisi server.
9. Berikan pesan kesalahan yang tidak membocorkan akun.
10. Sediakan proses logout yang membersihkan sesi.
11. Lindungi rute admin melalui pemeriksaan server.
12. Terapkan pemulihan akun melalui kanal terverifikasi.
13. Uji sesi kedaluwarsa.
14. Dokumentasikan konfigurasi autentikasi.
15. Jangan mengaktifkan login produksi tanpa backend aman.

## PROMPT 147 — Dashboard Admin
1. Petakan seluruh menu administrasi yang tersedia.
2. Kelompokkan fungsi berdasarkan hak akses.
3. Tampilkan ringkasan status data yang nyata.
4. Bedakan data demo dan data produksi.
5. Sediakan menu unggah dan publikasi.
6. Sediakan daftar berkas yang dihapus.
7. Tambahkan konfirmasi pada tindakan berisiko.
8. Catat hasil tindakan administrasi.
9. Hindari menampilkan informasi rahasia.
10. Pastikan navigasi sidebar dapat diciutkan.
11. Pertahankan keadaan menu pada navigasi internal.
12. Pastikan layout responsif.
13. Sediakan empty state untuk setiap tabel.
14. Uji seluruh tombol dan tautan.
15. Jangan menampilkan fungsi yang belum terhubung.

## PROMPT 148 — Hak akses dan keamanan
1. Buat matriks peran dan izin.
2. Pisahkan pengunjung, anggota, editor, dan admin.
3. Terapkan prinsip hak akses minimum.
4. Periksa izin pada setiap operasi sensitif.
5. Jangan mengandalkan tombol tersembunyi sebagai kontrol akses.
6. Validasi kepemilikan objek sebelum perubahan.
7. Cegah akses langsung ke data privat.
8. Sanitasi input dan output.
9. Cegah XSS pada konten galeri dan nama file.
10. Cegah CSRF pada endpoint yang memakai cookie.
11. Jangan menaruh secret pada bundle frontend.
12. Audit dependensi dan konfigurasi deployment.
13. Sediakan catatan insiden tanpa data sensitif.
14. Uji akses lintas peran.
15. Dokumentasikan batas keamanan GitHub Pages statis.

## PROMPT 149 — Navigasi dan routing
1. Inventarisasi seluruh route dan hash route.
2. Tetapkan satu sumber kebenaran navigasi.
3. Hindari handler klik yang saling bertentangan.
4. Pastikan tombol kembali browser berfungsi.
5. Pertahankan URL GitHub Pages pada navigasi internal.
6. Tangani route yang tidak dikenal.
7. Sinkronkan menu utama dan sidebar.
8. Pastikan menu dropdown dapat diakses keyboard.
9. Berikan penanda halaman aktif.
10. Hindari tautan dengan tujuan kosong.
11. Uji navigasi pada layar kecil.
12. Pastikan route langsung dapat dimuat ulang.
13. Verifikasi path relatif untuk subdirektori.
14. Dokumentasikan peta route.
15. Jangan mengubah URL publik tanpa alasan kompatibilitas.

## PROMPT 150 — Sistem desain antarmuka
1. Audit token warna dan tipografi.
2. Gunakan palet identitas putih dan biru PlanetBintang.
3. Pertahankan sudut persegi sesuai standar antarmuka.
4. Rapikan jarak dan grid konten.
5. Standarkan tinggi kontrol formulir.
6. Pastikan kontras teks memenuhi aksesibilitas.
7. Gunakan fokus keyboard yang terlihat.
8. Hindari garis dekoratif yang tidak diperlukan.
9. Pertahankan konsistensi ikon.
10. Sediakan layout responsif.
11. Hormati preferensi reduced motion.
12. Hindari CSS global yang merusak komponen lain.
13. Kelompokkan stylesheet berdasarkan modul.
14. Dokumentasikan token desain.
15. Uji halaman utama, galeri, login, dan dashboard.

## PROMPT 151 — Pencarian sistem
1. Audit indeks pencarian yang tersedia.
2. Bedakan pencarian lokal dan pencarian eksternal.
3. Pertahankan hasil pada route pencarian internal.
4. Normalisasi query dengan aman.
5. Escape query saat dirender.
6. Tampilkan sumber setiap hasil.
7. Sediakan status loading dan gagal.
8. Tangani hasil kosong.
9. Hindari mengirim data privat ke mesin pencari.
10. Batasi frekuensi permintaan bila memakai API.
11. Jangan menganggap iframe eksternal selalu diizinkan.
12. Sediakan tautan buka sumber.
13. Uji pencarian dengan karakter khusus.
14. Dokumentasikan cakupan indeks.
15. Jangan menampilkan hasil yang tidak diverifikasi.

## PROMPT 152 — Sinkronisasi dan integrasi
1. Petakan semua konektor yang benar-benar aktif.
2. Dokumentasikan sumber dan tujuan data.
3. Tetapkan format payload yang konsisten.
4. Validasi payload sebelum diproses.
5. Tangani timeout dan kegagalan koneksi.
6. Gunakan retry terbatas untuk operasi aman.
7. Cegah duplikasi operasi melalui idempotency bila didukung.
8. Jangan mengirim data privat tanpa izin.
9. Catat waktu sinkronisasi terakhir.
10. Bedakan sinkronisasi sukses dan parsial.
11. Sediakan antrean lokal hanya bila diperlukan.
12. Hindari loop sinkronisasi antar modul.
13. Uji data tidak lengkap.
14. Dokumentasikan batas API pihak ketiga.
15. Jangan mengklaim sinkronisasi real-time tanpa bukti.

## PROMPT 153 — Observabilitas dan log
1. Tentukan peristiwa sistem yang perlu dicatat.
2. Gunakan level info, warning, dan error.
3. Hindari pencatatan password dan token.
4. Sertakan konteks modul pada pesan error.
5. Sediakan ID korelasi bila backend mendukung.
6. Bedakan log browser dan log server.
7. Tangani kegagalan penyimpanan log.
8. Batasi ukuran log lokal.
9. Sediakan cara ekspor log yang aman.
10. Jangan menampilkan stack trace kepada pengunjung.
11. Pantau kegagalan aset utama.
12. Catat hasil validasi deployment.
13. Uji mode tanpa jaringan.
14. Dokumentasikan lokasi log.
15. Gunakan data terukur, bukan status buatan.

## PROMPT 154 — Kinerja dan optimasi
1. Ukur baseline pemuatan halaman.
2. Identifikasi JavaScript yang menghambat render.
3. Pertahankan pemuatan defer untuk skrip nonkritis.
4. Hindari memuat modul yang sama dua kali.
5. Kompres dan optimalkan aset gambar.
6. Gunakan lazy loading untuk media nonkritis.
7. Batasi render ulang daftar panjang.
8. Terapkan pagination atau virtualisasi bila dibutuhkan.
9. Hindari request berulang tanpa cache.
10. Gunakan cache dengan strategi invalidasi jelas.
11. Uji jaringan lambat.
12. Uji perangkat Android kelas menengah.
13. Periksa ukuran bundle.
14. Catat hasil sebelum dan sesudah optimasi.
15. Jangan mengorbankan fungsi demi skor sintetis.

## PROMPT 155 — Aksesibilitas
1. Audit struktur heading setiap halaman.
2. Gunakan landmark semantik.
3. Beri label pada seluruh input.
4. Sediakan alt pada gambar informatif.
5. Pastikan semua aksi dapat dilakukan dengan keyboard.
6. Jaga urutan fokus logis.
7. Gunakan aria hanya bila elemen semantik tidak cukup.
8. Umumkan status dinamis melalui live region.
9. Jangan menyampaikan status hanya dengan warna.
10. Pastikan modal mengelola fokus.
11. Pastikan tombol memiliki nama yang jelas.
12. Uji zoom dan ukuran teks.
13. Uji kontras warna.
14. Dokumentasikan temuan aksesibilitas.
15. Perbaiki masalah kritis sebelum rilis.

## PROMPT 156 — Pengujian otomatis
1. Inventarisasi test runner yang sudah digunakan.
2. Tambahkan pengujian tanpa mengganti toolchain secara mendadak.
3. Uji fungsi utilitas inti.
4. Uji validasi data REICDB.
5. Uji navigasi route utama.
6. Uji komponen form.
7. Uji filter File Manager.
8. Uji alur galeri.
9. Uji hak akses bila backend tersedia.
10. Gunakan fixture yang tidak berisi data pribadi.
11. Pastikan test deterministik.
12. Pisahkan unit test dan integration test.
13. Jalankan pemeriksaan lint bila tersedia.
14. Dokumentasikan perintah pengujian.
15. Catat kegagalan tanpa menyembunyikannya.

## PROMPT 157 — GitHub Pages dan deployment
1. Verifikasi branch sumber Pages yang aktif.
2. Periksa konfigurasi workflow deployment.
3. Pastikan build memakai base path yang benar.
4. Validasi aset pada subdirektori /.L/.
5. Pastikan file penting tidak dikecualikan.
6. Periksa hasil build sebelum publikasi.
7. Jalankan pemeriksaan tautan lokal.
8. Verifikasi workflow pada SHA yang sama.
9. Jangan menyimpulkan sukses dari workflow lama.
10. Periksa halaman utama setelah deployment.
11. Periksa route galeri dan VMDESKTOPREIC.
12. Periksa console error pada browser.
13. Simpan catatan SHA dan status workflow.
14. Sediakan prosedur rollback.
15. Jangan melakukan force push untuk perbaikan biasa.

## PROMPT 158 — Dokumentasi dan panduan
1. Perbarui README sesuai struktur aktual.
2. Dokumentasikan cara menjalankan pemeriksaan lokal.
3. Dokumentasikan konfigurasi Pages.
4. Dokumentasikan skema REICDB.
5. Dokumentasikan alur unggah dan publikasi.
6. Dokumentasikan peran dan izin.
7. Sertakan peta modul.
8. Berikan contoh konfigurasi tanpa secret.
9. Tandai fitur eksperimental.
10. Tandai fitur yang memerlukan backend.
11. Hindari klaim fitur yang belum tersedia.
12. Gunakan bahasa Indonesia yang konsisten.
13. Cantumkan tanggal dan versi dokumentasi.
14. Tautkan dokumentasi antar modul.
15. Pastikan instruksi dapat diikuti dari repositori bersih.

## PROMPT 159 — Integrasi dan regresi menyeluruh
1. Uji homepage dan seluruh menu utama.
2. Uji Galeri publik dan dashboard admin.
3. Uji registrasi dan login sesuai backend tersedia.
4. Uji RILE MANAJER.
5. Uji REICDB dan pemulihan data.
6. Uji VMDESKTOPREIC.
7. Uji pencarian dan navigasi.
8. Uji tampilan desktop dan mobile.
9. Uji aksesibilitas dasar.
10. Uji kegagalan jaringan dan data kosong.
11. Periksa error console.
12. Periksa file yang berubah dan dampaknya.
13. Perbaiki regresi yang dapat direproduksi.
14. Simpan hasil uji per modul.
15. Jangan menyatakan lulus jika pengujian belum dijalankan.

## PROMPT 160 — Kesiapan rilis dan pemeliharaan
1. Tinjau seluruh perubahan Prompt 141–159.
2. Pastikan setiap perubahan memiliki tujuan jelas.
3. Pastikan tidak ada secret dalam commit.
4. Pastikan data pengguna tidak tertimpa.
5. Pastikan migrasi memiliki jalur pemulihan.
6. Pastikan dokumentasi sesuai implementasi.
7. Pastikan pemeriksaan otomatis lulus.
8. Pastikan halaman utama dapat diakses.
9. Pastikan route penting dapat diakses.
10. Verifikasi SHA commit target.
11. Verifikasi workflow deployment untuk SHA tersebut.
12. Catat masalah yang belum terselesaikan.
13. Pisahkan blocker dan pekerjaan lanjutan.
14. Siapkan rollback bila rilis bermasalah.
15. Publikasikan hanya setelah persetujuan dan verifikasi.

---
Dokumen ini adalah spesifikasi kerja. Status implementasi setiap prompt harus dicatat berdasarkan perubahan dan pengujian nyata; dokumen ini sendiri tidak membuktikan fitur telah selesai.
