# Prompt 213 — Pencarian terpadu dan indeks AIREBER

Status: **pencarian terpadu privat diterapkan pada Account Center; indeks publik PlanetBintang belum dibangun**.

## Sumber data yang benar-benar tersedia

- File teks milik akun aktif dari `GET /api/account?action=files`; API membatasi daftar hingga 500 baris.
- Audit trail milik akun aktif dari `GET /api/account?action=audit`; UI saat ini memuat halaman awal dan dapat memuat halaman sebelumnya secara terpisah.
- Riwayat penggunaan AI dari `GET /api/account?action=usage`; hasil dibatasi oleh API.
- Daftar anggota hanya tersedia untuk admin melalui endpoint yang memeriksa izin `members:read`.

Tidak ditemukan layanan indeks pencarian lintas repositori, Galeri publik, dokumen publik, atau modul PlanetBintang lainnya yang dapat dipakai sebagai sumber indeks otoritatif pada backend AIREBER yang diperiksa.

## Perubahan Prompt 213

1. Menambahkan navigasi **Pencarian Terpadu** pada Account Center.
2. Menambahkan pencarian kata kunci pada nama, path, dan isi file teks akun yang sudah dimuat.
3. Menambahkan pencarian pada tindakan audit dan metadata pemakaian AI yang sudah dimuat.
4. Menambahkan pencarian nama/email/role/paket anggota hanya untuk admin yang sudah menerima daftar anggota melalui API berizin.
5. Menambahkan filter kategori dan pagination tampilan 20 hasil per halaman.
6. Menampilkan kategori dan cuplikan hasil, serta aksi untuk membuka panel sumber.
7. Menampilkan empty state saat query kosong atau tidak menemukan hasil.
8. Menghitung hasil di sisi klien dari snapshot sesi; tidak menambah endpoint publik atau mengirim data privat ke layanan pencarian eksternal.
9. Menjelaskan cakupan dan batas jumlah data yang dimuat agar hasil tidak diklaim sebagai indeks penuh.

## Batas privasi dan cakupan

- Hasil file, audit, dan penggunaan dibatasi pada data yang telah diberikan API untuk sesi akun aktif.
- Data anggota hanya dicari ketika role akun adalah admin; otorisasi tetap dilakukan backend.
- Pencarian ini bukan indeks global seluruh repositori, Galeri, VendorDomain, atau halaman publik PlanetBintang.
- Pagination hasil UI tidak menggantikan pagination backend; audit yang belum dimuat tidak akan muncul dalam pencarian.
- Hasil yang tidak muncul tidak membuktikan data tidak ada di sumber yang belum diindeks atau belum dimuat.
- Tidak ada data privat yang ditambahkan ke indeks publik.

## Rencana indeks publik sebelum diaktifkan

1. Buat allowlist sumber publik berdasarkan path dan status publikasi yang diverifikasi.
2. Kecualikan direktori privat, file konfigurasi, data akun, secrets, draft, dan arsip internal.
3. Bangun indeks metadata dengan `schemaVersion`, source ID, URL relatif, judul, kategori, ringkasan, dan waktu sinkronisasi.
4. Sinkronkan indeks melalui workflow backend yang dapat diulang dan idempotent.
5. Validasi path, ukuran, tipe konten, URL, dan escaping output.
6. Terapkan pagination server-side, batas query, dan penanganan indeks kedaluwarsa.
7. Tampilkan sumber setiap hasil dan bedakan hasil terindeks dari hasil eksternal.
8. Uji bahwa dokumen privat/draft tidak pernah muncul pada endpoint publik.

## Uji penerimaan yang masih diperlukan

- [ ] Pencarian file cocok pada nama, path, dan isi.
- [ ] Kategori file, aktivitas, pemakaian, dan anggota menghasilkan daftar yang sesuai.
- [ ] Member tidak dapat melihat kategori atau hasil anggota admin.
- [ ] Data dari akun lain tidak dapat muncul pada hasil member.
- [ ] Query kosong dan hasil kosong menampilkan empty state.
- [ ] Pagination hasil 20 item menjaga urutan dan batas halaman.
- [ ] Unicode, huruf besar/kecil, dan karakter khusus diuji.
- [ ] Hasil file membuka file yang sesuai pada File Manager.
- [ ] Hasil audit/pemakaian membuka Monitoring.
- [ ] Tidak ada isi file privat yang dikirim ke endpoint publik atau layanan eksternal.
- [ ] Uji performa dilakukan dengan jumlah dan ukuran file mendekati batas API.
- [ ] Build AIREBER dan uji staging dijalankan sebelum merge.

## Batas rilis

Perubahan hanya berada pada branch kerja `docs/prompt-201-220-current-io`. Tidak ada perubahan database, endpoint backend, indeks publik, branch produksi `io`, secret, atau deployment. Build dan pengujian runtime belum dijalankan; jangan menyatakan indeks global aktif.
