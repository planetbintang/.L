# ROADMAP PEMBANGUNAN PLANETBINTANG — PROMPT 201–220

Target repositori: `planetbintang/.L`  
Branch dasar: `io` (snapshot commit yang diperiksa: `39b0ac48f4dbd91e8e137b13208a898243e5fa68`)  
Prinsip: audit dahulu, perubahan kecil, kompatibel, terukur, aman, dan tidak menganggap spesifikasi sebagai fitur produksi.

> Naskah Prompt 201–220 ini disusun sebagai kelanjutan roadmap. Setiap prompt memiliki 15 butir. Penerapan runtime harus mengikuti hasil audit, bukan mengaktifkan layanan atau mengubah data produksi secara spekulatif.

## PROMPT 201 — Inventaris rilis dan integritas repositori
1. Catat SHA dasar dan branch sumber sebelum perubahan.
2. Inventarisasi direktori aplikasi yang benar-benar ada.
3. Catat entry point HTML, CSS, JavaScript, dan data.
4. Identifikasi file konfigurasi dan workflow CI yang aktif.
5. Periksa file JSON agar dapat diparse.
6. Cari penanda konflik merge yang tertinggal.
7. Periksa tautan aset lokal pada dokumen HTML.
8. Bedakan URL eksternal dan path relatif.
9. Catat file penting yang hilang tanpa membuat pengganti palsu.
10. Hindari mengikuti symlink keluar dari root repositori.
11. Jangan mencetak isi file rahasia dalam log.
12. Simpan hasil pemeriksaan dengan status lulus/gagal yang jelas.
13. Sertakan path dan alasan untuk setiap kegagalan.
14. Pastikan pemeriksaan dapat dijalankan ulang secara deterministik.
15. Jadikan baseline sebagai gerbang sebelum perubahan lanjutan.

## PROMPT 202 — Validasi aset dan routing GitHub Pages
1. Tetapkan base path publik `/.L/` sebagai konteks pemeriksaan.
2. Audit referensi `src`, `href`, dan aset CSS yang relevan.
3. Abaikan fragment, data URL, mailto, dan URL eksternal.
4. Normalisasi path tanpa menghapus konteks subdirektori.
5. Deteksi referensi file lokal yang tidak ditemukan.
6. Deteksi path absolut yang berpotensi keluar dari base path.
7. Periksa kapitalisasi nama file pada sistem case-sensitive.
8. Periksa halaman utama dan route Galeri.
9. Periksa route VMDESKTOPREIC bila direktori tersedia.
10. Periksa route VendorDomain bila direktori tersedia.
11. Jangan menganggap route valid hanya karena file root tersedia.
12. Dokumentasikan pengecualian route yang memang ditangani aplikasi.
13. Hindari mengganti URL publik tanpa bukti regresi.
14. Jalankan pemeriksaan pada build output jika proses build tersedia.
15. Catat hasil lokal dan hasil deployment secara terpisah.

## PROMPT 203 — Kontrak data dan validasi skema
1. Inventarisasi skema JSON dan migrasi yang benar-benar ada.
2. Catat versi setiap kontrak data.
3. Validasi JSON sebelum diproses.
4. Tolak field wajib yang hilang.
5. Validasi tipe dan rentang nilai.
6. Batasi ukuran payload sesuai kebutuhan modul.
7. Pisahkan metadata media dari binary object.
8. Pertahankan kompatibilitas data lama selama masa migrasi.
9. Jangan menghapus kolom atau koleksi tanpa rencana cutover.
10. Gunakan transaksi untuk perubahan yang saling terkait.
11. Dokumentasikan aturan tenant dan kepemilikan data.
12. Uji data kosong, rusak, dan tidak lengkap.
13. Sediakan pesan validasi yang tidak membocorkan data privat.
14. Catat versi skema pada hasil ekspor bila relevan.
15. Jangan mengklaim REICDB produksi aktif tanpa adapter dan backend teruji.

## PROMPT 204 — Pemeriksaan privasi dan keamanan rilis
1. Periksa perubahan agar tidak memasukkan token atau password.
2. Jangan menampilkan nilai secret saat pemeriksaan gagal.
3. Bedakan konfigurasi publik dan rahasia server.
4. Pastikan secret tidak ditanam dalam bundle frontend.
5. Periksa penggunaan `innerHTML` pada data pengguna.
6. Utamakan `textContent` untuk teks dinamis.
7. Validasi URL sebelum membuka sumber eksternal.
8. Pastikan tautan eksternal memakai rel yang aman bila membuka tab baru.
9. Jangan mempercayai validasi sisi klien sebagai otorisasi.
10. Lindungi operasi admin melalui backend tepercaya.
11. Hindari menyimpan kredensial di localStorage.
12. Jangan mencatat data pribadi yang tidak diperlukan.
13. Tinjau izin workflow sesuai prinsip minimum.
14. Pisahkan temuan terkonfirmasi dari pola yang perlu tinjauan manual.
15. Hentikan rilis jika ditemukan secret aktif atau akses tanpa otorisasi.

## PROMPT 205 — Gerbang rilis dan bukti verifikasi
1. Jalankan seluruh pemeriksaan statis yang tersedia.
2. Jalankan unit test dan integration test bila tersedia.
3. Catat perintah, waktu, dan hasil setiap pemeriksaan.
4. Verifikasi perubahan hanya pada file yang dimaksud.
5. Tinjau diff untuk perubahan destruktif.
6. Pastikan tidak ada data produksi dalam fixture.
7. Pastikan dokumentasi sesuai implementasi.
8. Pastikan workflow CI menguji commit yang sedang ditinjau.
9. Jangan memakai hasil workflow dari SHA yang berbeda.
10. Verifikasi branch target sebelum membuka pull request.
11. Gunakan pull request untuk review sebelum merge.
12. Jangan mempublikasikan Pages dari branch eksperimen.
13. Catat blocker yang belum selesai.
14. Siapkan rollback untuk perubahan yang memengaruhi data.
15. Nyatakan status rilis hanya berdasarkan bukti aktual.

## PROMPT 206 — Tata kelola akun dan profil
1. Inventarisasi model profil yang tersedia.
2. Pisahkan identitas akun dari metadata profil.
3. Validasi field profil yang dapat diedit.
4. Batasi field sensitif dari tampilan publik.
5. Sediakan keadaan profil belum lengkap.
6. Pastikan perubahan profil memiliki actor dan timestamp.
7. Terapkan pemeriksaan kepemilikan di server.
8. Hindari mempercayai ID pengguna dari browser.
9. Sediakan alur perubahan email terverifikasi bila backend mendukung.
10. Dokumentasikan retensi data profil.
11. Uji input Unicode dan karakter khusus.
12. Tangani nama panjang tanpa merusak layout.
13. Sediakan label aksesibel pada formulir.
14. Jangan menampilkan data akun demo sebagai data nyata.
15. Dokumentasikan batas fitur profil statis.

## PROMPT 207 — Manajemen peran dan izin
1. Petakan peran pengunjung, anggota, editor, dan admin.
2. Definisikan izin per tindakan, bukan hanya per halaman.
3. Terapkan prinsip least privilege.
4. Pisahkan autentikasi dari otorisasi.
5. Validasi izin pada server untuk setiap operasi sensitif.
6. Tolak secara default jika izin tidak diketahui.
7. Hindari role escalation melalui payload klien.
8. Catat perubahan peran dalam audit log.
9. Wajibkan konfirmasi untuk perubahan akses berisiko.
10. Uji akses lintas peran.
11. Uji akses objek milik pengguna lain.
12. Jangan menyimpan role admin sebagai flag yang dapat diubah klien.
13. Sediakan prosedur pencabutan akses.
14. Dokumentasikan pemilik kebijakan akses.
15. Jangan mengaktifkan kontrol produksi tanpa backend.

## PROMPT 208 — Alur kerja konten Galeri
1. Definisikan status draft, review, published, dan archived.
2. Tetapkan transisi status yang diizinkan.
3. Validasi metadata sebelum pengajuan review.
4. Wajibkan judul dan teks alternatif untuk gambar informatif.
5. Tampilkan pratinjau sebelum publikasi.
6. Pisahkan daftar publik dari antrean administrasi.
7. Cegah konten draft tampil pada halaman publik.
8. Catat actor dan waktu setiap transisi.
9. Simpan alasan penolakan secara terstruktur.
10. Batasi publikasi sesuai izin.
11. Pastikan item archived tidak muncul pada pencarian publik.
12. Sediakan status kosong dan gagal.
13. Uji transisi yang tidak sah.
14. Dokumentasikan pemulihan konten.
15. Jangan mengklaim unggahan permanen tanpa object storage/backend.

## PROMPT 209 — Media dan penyimpanan berkas
1. Inventarisasi penyimpanan media yang digunakan.
2. Pisahkan metadata dan binary media.
3. Validasi ukuran dan tipe konten di server.
4. Normalisasi nama berkas.
5. Cegah path traversal.
6. Gunakan nama object unik bila storage mendukung.
7. Hitung checksum untuk integritas.
8. Sediakan status upload yang dapat ditelusuri.
9. Tangani unggahan terputus.
10. Batasi akses berkas privat.
11. Gunakan URL bertanda tangan bila diperlukan.
12. Hindari menaruh binary besar di Git.
13. Sediakan kebijakan retensi.
14. Uji unduh dan pemulihan.
15. Dokumentasikan batas browser-local storage.

## PROMPT 210 — Dashboard admin operasional
1. Audit menu admin yang benar-benar tersedia.
2. Kelompokkan menu berdasarkan tugas.
3. Tampilkan metrik hanya dari sumber terverifikasi.
4. Bedakan data live, cache, dan demo.
5. Hubungkan menu unggah ke alur yang tersedia.
6. Hubungkan publikasi ke pemeriksaan izin.
7. Tampilkan berkas terhapus sesuai kebijakan akses.
8. Sediakan konfirmasi untuk aksi berisiko.
9. Tampilkan hasil aksi dan pesan gagal.
10. Pastikan sidebar dapat diciutkan.
11. Pertahankan navigasi keyboard.
12. Sediakan empty state pada tabel.
13. Hindari tombol yang tidak memiliki aksi.
14. Uji pada layar ponsel dan desktop.
15. Tandai fungsi yang menunggu backend.

## PROMPT 211 — Audit trail dan riwayat aktivitas
1. Tentukan peristiwa yang wajib diaudit.
2. Catat actor, tindakan, objek, dan waktu.
3. Jangan merekam password atau token.
4. Gunakan identitas korelasi bila tersedia.
5. Pisahkan audit trail dari log debug.
6. Batasi akses ke riwayat sensitif.
7. Cegah modifikasi audit dari klien.
8. Gunakan penyimpanan append-only bila tersedia.
9. Dokumentasikan retensi dan penghapusan.
10. Sediakan filter waktu dan jenis tindakan.
11. Paginasikan daftar aktivitas panjang.
12. Tangani zona waktu secara konsisten.
13. Uji pencatatan kegagalan dan keberhasilan.
14. Hindari menyimpulkan actor dari input yang tidak tepercaya.
15. Dokumentasikan batas audit pada mode statis.

## PROMPT 212 — Notifikasi dan pusat pesan
1. Inventarisasi kanal notifikasi yang aktif.
2. Bedakan notifikasi sistem dan pesan pengguna.
3. Tetapkan skema payload berversi.
4. Validasi tujuan dan isi notifikasi.
5. Sediakan status unread dan read bila backend mendukung.
6. Hindari mengirim data sensitif ke kanal publik.
7. Tangani duplikasi notifikasi.
8. Sediakan keadaan kosong.
9. Pastikan notifikasi dapat diakses keyboard.
10. Umumkan perubahan status melalui live region.
11. Batasi frekuensi notifikasi.
12. Dokumentasikan preferensi pengguna.
13. Uji kegagalan pengiriman.
14. Jangan mengklaim push notification aktif tanpa service yang berjalan.
15. Pisahkan notifikasi contoh dari notifikasi nyata.

## PROMPT 213 — Pencarian terpadu dan indeks
1. Inventarisasi sumber data yang boleh dicari.
2. Tetapkan field yang dapat diindeks.
3. Kecualikan data privat dari indeks publik.
4. Normalisasi query tanpa mengubah makna.
5. Escape query dan hasil saat dirender.
6. Sediakan filter kategori.
7. Tampilkan asal setiap hasil.
8. Sediakan pagination atau batas hasil.
9. Tangani query kosong.
10. Tangani kegagalan indeks.
11. Sinkronkan indeks setelah perubahan konten.
12. Catat waktu pembaruan indeks.
13. Uji karakter Unicode.
14. Uji hasil lintas kategori.
15. Dokumentasikan cakupan dan keterlambatan indeks.

## PROMPT 214 — API dan integrasi eksternal
1. Inventarisasi endpoint yang benar-benar tersedia.
2. Dokumentasikan metode, skema, dan autentikasi.
3. Validasi input pada server.
4. Gunakan respons error yang konsisten.
5. Terapkan pagination pada koleksi besar.
6. Terapkan rate limit pada endpoint sensitif.
7. Gunakan idempotency untuk operasi yang sesuai.
8. Terapkan timeout dan retry terbatas.
9. Jangan mengekspos secret provider ke browser.
10. Catat versi API.
11. Uji kompatibilitas klien lama.
12. Dokumentasikan batas CORS.
13. Pantau kegagalan integrasi.
14. Sediakan mode sandbox bila provider mendukung.
15. Jangan membuat endpoint fiktif untuk mengisi UI.

## PROMPT 215 — Kinerja halaman dan aset
1. Ukur baseline sebelum optimasi.
2. Identifikasi aset terbesar.
3. Kurangi pemuatan skrip yang tidak diperlukan.
4. Hindari duplikasi dependensi.
5. Gunakan defer atau module sesuai kebutuhan.
6. Optimalkan gambar tanpa mengubah sumber asli.
7. Terapkan lazy loading untuk media nonkritis.
8. Tetapkan dimensi media untuk mengurangi layout shift.
9. Batasi jumlah item DOM.
10. Gunakan pagination pada daftar besar.
11. Periksa cache header bila server mendukung.
12. Uji jaringan lambat.
13. Uji perangkat Android.
14. Catat metrik sebelum dan sesudah.
15. Jangan menyatakan peningkatan tanpa pengukuran.

## PROMPT 216 — Aksesibilitas dan responsivitas
1. Audit heading dan landmark.
2. Pastikan setiap kontrol memiliki label.
3. Pastikan fokus keyboard terlihat.
4. Pastikan urutan tab logis.
5. Kelola fokus saat modal dibuka dan ditutup.
6. Sediakan alt text yang bermakna.
7. Jangan mengandalkan warna sebagai satu-satunya indikator.
8. Pastikan kontras teks memadai.
9. Dukung zoom halaman.
10. Hormati reduced motion.
11. Uji lebar layar kecil.
12. Uji orientasi portrait dan landscape.
13. Hindari scroll horizontal yang tidak disengaja.
14. Uji dengan keyboard saja.
15. Catat temuan dan tingkat keparahan.

## PROMPT 217 — Backup, restore, dan pemulihan
1. Inventarisasi data yang perlu dicadangkan.
2. Pisahkan backup database dan object storage.
3. Tentukan jadwal dan retensi sesuai kapasitas.
4. Lindungi backup dengan enkripsi.
5. Catat checksum dan waktu snapshot.
6. Verifikasi integritas setelah backup.
7. Uji restore di lingkungan terisolasi.
8. Jangan menimpa produksi saat uji restore.
9. Dokumentasikan urutan pemulihan.
10. Tetapkan target RPO dan RTO yang realistis.
11. Catat dependensi pemulihan.
12. Uji backup yang tidak lengkap.
13. Batasi akses ke arsip backup.
14. Simpan bukti uji restore.
15. Jangan mengklaim backup aktif jika belum dijalankan.

## PROMPT 218 — CI, dependensi, dan supply chain
1. Inventarisasi workflow CI yang aktif.
2. Terapkan permission minimum pada workflow.
3. Pin action eksternal ke versi atau SHA yang ditinjau.
4. Periksa lockfile bila package manager digunakan.
5. Audit dependensi langsung dan transitif.
6. Jalankan pemeriksaan statis pada pull request.
7. Hindari menjalankan kode tak tepercaya dengan secret.
8. Batasi akses token CI.
9. Simpan artifact tanpa data rahasia.
10. Pisahkan job test dan release.
11. Wajibkan pemeriksaan sebelum merge.
12. Catat versi runtime.
13. Uji workflow pada branch nonproduksi.
14. Dokumentasikan prosedur pembaruan dependensi.
15. Jangan mengubah workflow produksi tanpa tinjauan.

## PROMPT 219 — Dokumentasi operasional dan dukungan
1. Perbarui peta arsitektur berdasarkan implementasi aktual.
2. Dokumentasikan cara menjalankan aplikasi.
3. Dokumentasikan pemeriksaan kualitas.
4. Dokumentasikan konfigurasi tanpa secret.
5. Sediakan runbook insiden.
6. Sediakan panduan backup dan restore.
7. Dokumentasikan alur Galeri.
8. Dokumentasikan File Manager.
9. Dokumentasikan VMDESKTOPREIC.
10. Dokumentasikan VendorDomain.
11. Tandai fitur eksperimental.
12. Tandai integrasi yang belum aktif.
13. Cantumkan pemilik dan tanggal pembaruan.
14. Tautkan dokumen yang saling terkait.
15. Uji instruksi dari checkout bersih.

## PROMPT 220 — Audit akhir dan rencana tahap berikutnya
1. Tinjau seluruh hasil Prompt 201–219.
2. Cocokkan setiap klaim dengan kode dan bukti uji.
3. Periksa seluruh perubahan pada diff.
4. Pastikan tidak ada secret atau data pribadi tertinggal.
5. Pastikan migrasi memiliki rencana pemulihan.
6. Pastikan fungsi penting memiliki pengujian.
7. Pastikan dokumentasi tidak melebih-lebihkan status.
8. Verifikasi branch dan SHA yang ditinjau.
9. Verifikasi workflow pada SHA yang sama.
10. Uji route publik yang menjadi target rilis.
11. Catat blocker dan risiko tersisa.
12. Pisahkan pekerjaan frontend dan backend.
13. Buat daftar prioritas tahap berikutnya.
14. Minta review sebelum merge.
15. Publikasikan hanya setelah gerbang rilis disetujui.

---
Dokumen ini adalah roadmap kerja. Pembuatan prompt dan alat validasi tidak membuktikan seluruh fitur produk sudah aktif; status setiap modul wajib didukung implementasi dan pengujian nyata.
