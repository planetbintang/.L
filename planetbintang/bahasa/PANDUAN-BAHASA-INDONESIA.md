# Bahasa Indonesia sebagai bahasa utama PlanetBintang

## Penerapan
Lapisan ini menjadi penerjemah antarmuka bersama untuk halaman utama dan komponen yang memuat skrip bersama. Runtime memproses teks yang tampil, placeholder, judul, teks alternatif, dan atribut aksesibilitas. Komponen yang dimuat belakangan diproses otomatis melalui pengamat perubahan dokumen.

## Batas aman
- Tidak mengubah URL, nama berkas, ID, kelas CSS, nama fungsi API, kunci JSON, protokol, atau kode pihak ketiga.
- Elemen `code`, `pre`, `script`, `style`, dan `textarea` dikecualikan.
- Komponen dapat dikecualikan dengan atribut `data-pb-bahasa="off"`.
- Padanan baru dapat didaftarkan melalui `window.PBBAHASA.daftarkan({ "Istilah asing": "Padanan Indonesia" })`.

## Sintaks REIC berbahasa Indonesia
Kompilator menyediakan padanan kata kunci seperti `fungsi`, `tetap`, `biarkan`, `jika`, `selain`, `untuk`, `kembalikan`, `benar`, `salah`, dan `kosong`. String dan komentar dipertahankan.

Contoh:
```javascript
tetap pesan = "Halo PlanetBintang";
fungsi sapa(nama) {
  kembalikan pesan + ", " + nama;
}
```

Gunakan fungsi `kompilasi(sumber)` dari `bahasa-indonesia-kompilator.reicjs` untuk menghasilkan JavaScript.

## Otomatisasi lanjutan
Untuk komponen baru, gunakan label Bahasa Indonesia langsung. Untuk komponen yang dihasilkan dinamis, runtime akan memproses node baru. Tambahkan padanan istilah khusus melalui kamus bersama, jangan mengganti kontrak teknis.

## Catatan biner
Kompilator saat ini menghasilkan kode sumber JavaScript yang dapat dijalankan oleh runtime JavaScript. Ini bukan kompilator kode mesin dan belum menghasilkan berkas jalankan asli. Pembuatan biner native memerlukan target sistem operasi, arsitektur prosesor, dan rantai perkakas kompilasi yang sesuai.


## Kebijakan Bahasa Indonesia menyeluruh
Bahasa Indonesia ditetapkan sebagai bahasa antarmuka dan dokumentasi utama untuk seluruh komponen yang mengimpor runtime bersama. Teks asing pada antarmuka dipadankan berdasarkan kamus istilah dan diperiksa kembali oleh pengelola komponen. Istilah baku teknis yang menjadi bagian dari standar bahasa pemrograman, protokol jaringan, nama API, format data, atau antarmuka sistem operasi dipertahankan pada lapisan mesin agar kompatibilitas tetap terjaga; padanan Indonesianya digunakan pada tampilan dan panduan.

Kamus dapat diperluas melalui `window.PBBAHASA.daftarkan({ "Istilah asing": "Padanan Indonesia" })`. Gunakan `data-pb-bahasa="off"` hanya untuk potongan kode, contoh bahasa asing yang memang sedang dipelajari, atau konten yang wajib dipertahankan apa adanya.

Sintaks Indonesia yang disediakan meliputi kata kunci kendali alur, deklarasi, logika, kelas, modul, dan penanganan kesalahan. Hasil kompilasi tetap mengikuti tata bahasa JavaScript karena itulah bahasa sasaran mesin saat ini.
