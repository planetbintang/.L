# PROMPT 105 — ALUR UNGGAH DAN PUBLIKASI MEDIA

Tanggal: 2026-11-15
Branch: `work/prompts-101-120-gallery-admin-quality`

## Implementasi UI
- Mengganti placeholder `bintang/packages/reicmedia/index.html` dengan formulir persiapan media.
- Memvalidasi tipe JPEG, PNG, WebP dan batas ukuran 10 MB di browser.
- Menyediakan pratinjau lokal, metadata judul/deskripsi/teks alternatif, dan pesan status.
- Membersihkan object URL pratinjau.
- Menyatakan dengan jelas bahwa belum ada unggah, penyimpanan, atau publikasi server.
- Memperbarui README dengan kebutuhan validasi server dan keamanan.

## Batasan
Validasi klien dapat dilewati dan tidak membuktikan keamanan isi berkas. Backend belum tersedia untuk pemeriksaan MIME/isi, penyimpanan objek, izin admin, status draf/tinjau/publikasi, idempotensi, atau audit log. Tidak ada berkas yang dikirim ke server.

## Status
Prompt 105: kerangka UI persiapan unggah diterapkan. Unggah persisten dan publikasi tetap tertahan sampai backend dan kontrol keamanan tersedia.
