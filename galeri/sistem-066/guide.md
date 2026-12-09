# Sistem Galeri 66 — MOTION GRAPHICS

## Identitas
Sistem ini merupakan bagian dari Galeri PlanetBintang dan menggunakan penyimpanan AIREBER.
Koleksi grafis bergerak, judul animasi, transisi, dan komposisi visual.

## Fungsi aktif
- Impor berkas dengan validasi ekstensi dan ukuran.
- Penyimpanan aset lokal melalui IndexedDB.
- Pencarian nama aset dan filter format.
- Kartu koleksi dan pratinjau media.
- Penghapusan aset dan ekspor metadata JSON.
- Dukungan layar ponsel dan akses keyboard.

## Format yang diizinkan
MP4, WEBM, GIF, SVG, PNG

## Struktur 13 berkas
1. `index.html` — antarmuka utama.
2. `styles.css` — gaya dan layout responsif.
3. `app.js` — runtime galeri.
4. `system.ae` — konfigurasi penyimpanan privat.
5. `public.ea` — aturan proyeksi publik.
6. `display.aeea` — kontrak komponen tampilan.
7. `layers.ieje` — urutan lapisan antarmuka.
8. `core.nz` — inti visual dan batas sistem.
9. `schema.aireber` — skema data AIREBER.
10. `runtime.reicjs` — konfigurasi runtime.
11. `guide.reicg` — panduan operasi.
12. `metadata.aireber` — identitas dan format sistem.
13. `integrity.sha256` — petunjuk integritas berkas.

## Cara penggunaan
1. Buka halaman sistem dari Galeri PlanetBintang.
2. Pilih berkas pada bagian Tambah aset.
3. Pastikan format termasuk allowlist.
4. Gunakan pencarian dan filter untuk menemukan aset.
5. Tekan Pratinjau untuk melihat media yang didukung browser.
6. Hapus aset melalui tombol Hapus.
7. Gunakan ekspor metadata untuk pencadangan.

## Skema AIREBER
Setiap record menyimpan id, system, name, extension, mime, size, blob, createdAt, dan visibility. Record ditandai private secara default. IndexedDB menyimpan binary blob pada perangkat browser.
## Batas penyimpanan
Penyimpanan ini aktif secara lokal pada perangkat. Sinkronisasi lintas perangkat, autentikasi akun, pemindaian malware server, dan publikasi memerlukan backend AIREBER yang terhubung. Antarmuka tidak mengklaim sinkronisasi server bila backend belum tersedia.

## Keamanan
- Jangan menyimpan token atau rahasia di JavaScript klien.
- Validasi ulang MIME dan ukuran pada backend sebelum sinkronisasi.
- Terapkan autentikasi dan otorisasi pemilik aset.
- Jangan menerbitkan aset privat tanpa persetujuan.
- Simpan checksum dan audit log pada backend.
- Batasi ukuran unggahan sesuai kebijakan server.

## Uji penerimaan
- Halaman dan script termuat tanpa error.
- Database IndexedDB dapat dibuka.
- Berkas dengan ekstensi di luar allowlist ditolak.
- Berkas lebih dari 250 MB ditolak.
- Pencarian dan filter mengubah hasil.
- Pratinjau dapat dibuka dan ditutup.
- Hapus memperbarui daftar koleksi.
- Data tetap tersedia setelah halaman dimuat ulang.
- Metadata dapat diekspor sebagai JSON.
- Layout berfungsi pada ponsel.

## Pemeliharaan
Jaga konsistensi nama AIREBER pada skema, runtime, metadata, dan antarmuka. Jangan menghapus fitur lama Galeri utama. Uji perubahan di browser sebelum publikasi Pages.

### Catatan pemeliharaan 69
Lakukan pengujian regresi pada unggah, validasi, penyimpanan, pencarian, pratinjau, dan penghapusan.

### Catatan pemeliharaan 72
Lakukan pengujian regresi pada unggah, validasi, penyimpanan, pencarian, pratinjau, dan penghapusan.

### Catatan pemeliharaan 75
Lakukan pengujian regresi pada unggah, validasi, penyimpanan, pencarian, pratinjau, dan penghapusan.

### Catatan pemeliharaan 78
Lakukan pengujian regresi pada unggah, validasi, penyimpanan, pencarian, pratinjau, dan penghapusan.

### Catatan pemeliharaan 81
Lakukan pengujian regresi pada unggah, validasi, penyimpanan, pencarian, pratinjau, dan penghapusan.

### Catatan pemeliharaan 84
Lakukan pengujian regresi pada unggah, validasi, penyimpanan, pencarian, pratinjau, dan penghapusan.

### Catatan pemeliharaan 87
Lakukan pengujian regresi pada unggah, validasi, penyimpanan, pencarian, pratinjau, dan penghapusan.

### Catatan pemeliharaan 90
Lakukan pengujian regresi pada unggah, validasi, penyimpanan, pencarian, pratinjau, dan penghapusan.

### Catatan pemeliharaan 93
Lakukan pengujian regresi pada unggah, validasi, penyimpanan, pencarian, pratinjau, dan penghapusan.

### Catatan pemeliharaan 96
Lakukan pengujian regresi pada unggah, validasi, penyimpanan, pencarian, pratinjau, dan penghapusan.

### Catatan pemeliharaan 99
Lakukan pengujian regresi pada unggah, validasi, penyimpanan, pencarian, pratinjau, dan penghapusan.

### Catatan pemeliharaan 102
Lakukan pengujian regresi pada unggah, validasi, penyimpanan, pencarian, pratinjau, dan penghapusan.

### Catatan pemeliharaan 105
Lakukan pengujian regresi pada unggah, validasi, penyimpanan, pencarian, pratinjau, dan penghapusan.