# REIC Media — PlanetBintang

Pratinjau persiapan unggah dan pemeriksaan media lokal.

## Fitur UI
- Pemilihan gambar JPEG, PNG, dan WebP.
- Batas ukuran sisi klien 10 MB.
- Pratinjau lokal menggunakan object URL yang dibersihkan setelah digunakan.
- Metadata judul, deskripsi, dan teks alternatif.
- Pesan validasi dan status yang dapat dibaca teknologi bantu.

## Batas keamanan dan penyimpanan
Validasi browser tidak menggantikan pemeriksaan server. Paket ini belum mengunggah atau menyimpan berkas. Backend wajib memeriksa MIME dan isi berkas, ukuran, nama objek, otorisasi peran, malware policy, idempotensi, dan audit log sebelum media dapat dipublikasikan. Jangan anggap berkas yang lolos validasi klien aman untuk produksi.
