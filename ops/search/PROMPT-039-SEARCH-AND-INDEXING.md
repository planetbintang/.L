# PROMPT 039 — PENCARIAN DAN INDEKS PLANETBINTANG

Status: spesifikasi implementasi dan kriteria penerimaan; bukan bukti fitur telah aktif.

1. Definisikan ruang lingkup pencarian: halaman internal, dokumen publik, Galeri, modul, dan indeks repositori yang diizinkan.
2. Gunakan satu pola URL internal yang mempertahankan hasil pada route `#cari` sesuai struktur situs.
3. Standarkan normalisasi query, spasi, karakter khusus, bahasa, dan penanganan query kosong.
4. Tampilkan hasil internal dengan judul, ringkasan, sumber, dan tautan yang dapat diverifikasi.
5. Pisahkan hasil lokal PlanetBintang dari hasil mesin pencari eksternal.
6. Buka mesin pencari eksternal melalui pilihan yang jelas tanpa mengubah hasil internal menjadi redirect paksa.
7. Jangan menampilkan domain penyedia eksternal sebagai elemen antarmuka bila tidak diperlukan oleh desain.
8. Batasi indeks pada konten publik dan hormati izin akses untuk dokumen serta repositori privat.
9. Gunakan metadata canonical, sitemap, robots policy, dan status indeks yang sesuai dengan halaman nyata.
10. Tambahkan pagination atau pemuatan bertahap agar hasil besar tidak membebani browser.
11. Berikan state loading, tidak ditemukan, offline, dan gagal memuat secara eksplisit.
12. Sanitasi query dan hasil agar teks indeks tidak dapat menyuntikkan HTML atau skrip.
13. Ukur relevansi berdasarkan kecocokan judul, isi, kategori, dan kebaruan tanpa mengarang skor.
14. Uji deep link `#cari`, refresh, tombol kembali, akses keyboard, dan tampilan mobile.
15. Dokumentasikan bahwa pencarian lintas repositori atau data privat membutuhkan indeks dan API server yang memiliki otorisasi.
