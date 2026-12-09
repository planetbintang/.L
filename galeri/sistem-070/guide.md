# Sistem Galeri 70 — TEMPLATE VIDEO

Sistem terintegrasi Galeri PlanetBintang menggunakan AIREBER.
Intro, outro, lower-third, storyboard, dan template video.

## Fungsi
- Unggah dan validasi berkas.
- Penyimpanan lokal IndexedDB.
- Pencarian dan filter format.
- Pratinjau media yang didukung browser.
- Penghapusan aset.

## Format
mp4, webm, json, svg, zip

## Tiga belas berkas
1. index.html — antarmuka.
2. styles.css — gaya.
3. app.js — runtime.
4. system.ae — penyimpanan privat.
5. public.ea — proyeksi publik.
6. display.aeea — tampilan.
7. layers.ieje — lapisan UI.
8. core.nz — inti visual.
9. schema.aireber — skema data.
10. runtime.reicjs — runtime.
11. guide.reicg — panduan.
12. metadata.json — metadata.
13. integrity.sha256 — integritas.

## Prosedur
1. Buka sistem dari galeri utama.
2. Pilih berkas lokal.
3. Pastikan format diterima.
4. Gunakan pencarian dan filter.
5. Lihat pratinjau.
6. Hapus item bila diperlukan.
7. Muat ulang untuk memeriksa persistensi.

## Penyimpanan AIREBER
Object store assets menyimpan id, system, name, extension, mime, size, blob, createdAt, dan visibility. Aset default bersifat privat.

## Batasan
IndexedDB aktif pada perangkat browser. Sinkronisasi lintas perangkat, autentikasi akun, dan publikasi memerlukan backend AIREBER terotorisasi.

## Keamanan
Validasi MIME dan ukuran di server, lakukan autentikasi, otorisasi, pemindaian berkas, checksum, dan audit log sebelum sinkronisasi.

## Pengujian
Periksa unggah, penolakan ekstensi tak didukung, pencarian, filter, pratinjau, penghapusan, persistensi reload, dan tampilan ponsel.

## Pemeliharaan
Pertahankan nama AIREBER pada skema dan runtime. Jangan menghapus fitur galeri lama.
### Operations note 54
Run regression tests before release.
### Operations note 55
Run regression tests before release.
### Operations note 56
Run regression tests before release.
### Operations note 57
Run regression tests before release.
### Operations note 58
Run regression tests before release.
### Operations note 59
Run regression tests before release.
### Operations note 60
Run regression tests before release.
### Operations note 61
Run regression tests before release.
### Operations note 62
Run regression tests before release.
### Operations note 63
Run regression tests before release.
### Operations note 64
Run regression tests before release.
### Operations note 65
Run regression tests before release.
### Operations note 66
Run regression tests before release.
### Operations note 67
Run regression tests before release.
### Operations note 68
Run regression tests before release.
### Operations note 69
Run regression tests before release.
### Operations note 70
Run regression tests before release.
### Operations note 71
Run regression tests before release.
### Operations note 72
Run regression tests before release.
### Operations note 73
Run regression tests before release.
### Operations note 74
Run regression tests before release.
### Operations note 75
Run regression tests before release.
### Operations note 76
Run regression tests before release.
### Operations note 77
Run regression tests before release.
### Operations note 78
Run regression tests before release.
### Operations note 79
Run regression tests before release.
### Operations note 80
Run regression tests before release.
### Operations note 81
Run regression tests before release.
### Operations note 82
Run regression tests before release.
### Operations note 83
Run regression tests before release.
### Operations note 84
Run regression tests before release.
### Operations note 85
Run regression tests before release.
### Operations note 86
Run regression tests before release.
### Operations note 87
Run regression tests before release.
### Operations note 88
Run regression tests before release.
### Operations note 89
Run regression tests before release.
### Operations note 90
Run regression tests before release.
### Operations note 91
Run regression tests before release.
### Operations note 92
Run regression tests before release.
### Operations note 93
Run regression tests before release.
### Operations note 94
Run regression tests before release.
### Operations note 95
Run regression tests before release.
### Operations note 96
Run regression tests before release.
### Operations note 97
Run regression tests before release.
### Operations note 98
Run regression tests before release.
### Operations note 99
Run regression tests before release.
### Operations note 100
Run regression tests before release.
### Operations note 101
Run regression tests before release.
### Operations note 102
Run regression tests before release.
### Operations note 103
Run regression tests before release.
### Operations note 104
Run regression tests before release.
### Operations note 105
Run regression tests before release.