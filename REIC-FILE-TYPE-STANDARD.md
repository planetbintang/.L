# PlanetBintang REIC File Type Registry

Registry bersama untuk browser PlanetBintang, VMDESKTOPREIC, dan aplikasi File Manager.

| Ekstensi | Format standar/kanonis | MIME | Perilaku |
|---|---|---|---|
| `.REIC` | HTML | `text/html` | Dokumen/halaman HTML |
| `.REICSS` | CSS | `text/css` | Stylesheet |
| `.REICJS` | JavaScript REIC | `text/javascript` | Kode JavaScript; tidak dieksekusi otomatis saat preview |
| `.REICDB` | DB | `application/vnd.planetbintang.reic-db+json` | Data database; JSON bila isi file memakai JSON |
| `.REICG` | TXT | `text/plain; charset=utf-8` | Teks/konfigurasi |

## API browser

Skrip `file-extension-registry.js` menyediakan `window.PBFileTypes`:

- `resolve(filenameOrExtension)` — metadata format dan MIME.
- `extensionOf(filename)` — membaca ekstensi.
- `read(file)` — membaca File/Blob sebagai teks beserta formatnya.
- `download(filename, content)` — mengunduh dengan nama dan MIME yang benar.
- `accept` — daftar ekstensi untuk atribut `accept` pada input file.
- `list()` — seluruh format yang didukung.

## Integrasi dan batas platform

Gunakan registry yang sama untuk pemilih file, File Manager, editor, preview, impor, ekspor, dan validasi. Preview JavaScript hanya menampilkan teks; eksekusi harus menjadi tindakan eksplisit dan terisolasi. Untuk `.REIC`, renderer dapat memuat HTML sebagai dokumen terpisah/sandbox.

GitHub Pages adalah hosting statis: ia tidak dapat memasang asosiasi ekstensi pada Android/Windows/Linux, dan tidak menyediakan konfigurasi MIME server khusus untuk ekstensi baru. Karena itu aplikasi web memakai registry ini untuk membaca/mengunduh file. Agar file dapat dibuka langsung dari aplikasi lain di perangkat, diperlukan aplikasi native/handler OS atau server yang mendukung MIME mapping. Ekstensi tetap dipertahankan saat penyimpanan; alias kanonis hanya metadata, bukan penggantian nama otomatis.
