# Aturan sintaks Bahasa Pemrograman Indonesia (.bindo)

## Dasar
- Kata kunci dan perintah bahasa sumber menggunakan Bahasa Indonesia.
- Nama variabel, fungsi, kelas, modul, berkas, dan folder boleh memakai kata Bahasa Indonesia.
- Teks di dalam tanda petik dan komentar tidak diterjemahkan oleh mesin.
- Mesin penerjemah menghasilkan JavaScript untuk dijalankan pada lingkungan JavaScript yang tersedia; lingkungan pelaksana tetap memakai standar teknisnya.

## Kata kunci awal
| .bindo | Hasil pelaksanaan |
|---|---|
| tetapkan | const |
| ubah | let |
| fungsi | function |
| jika | if |
| lain | else |
| selama | while |
| untuk | for |
| kembali | return |
| benar / salah | true / false |
| kosong | null |
| kelas | class |
| baru | new |
| impor / ekspor | import / export |
| asinkron / tunggu | async / await |
| tampilkan | console.log |

## Perintah
Terjemahkan satu berkas:
`node leksikon/alat/penerjemah.mjs program.bindo program.js`

Buat salinan .bindo dari sumber JavaScript:
`node leksikon/alat/alihbahasakan-sumber.mjs ./proyek`
Tambahkan `--terapkan` setelah memeriksa simulasi untuk benar-benar membuat salinan.

## Batas aman
Konversi tidak mengubah teks di dalam string atau komentar. Pemetaan nama folder/berkas dijalankan terpisah dan secara bawaan hanya simulasi. Jangan mengubah semua nama jalur pada repositori produksi tanpa meninjau konflik, impor, tautan, dan alur kerja.
