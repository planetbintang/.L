# PlanetBintang Wiki

Antarmuka ensiklopedia berada di `/wiki/` dan data artikel awal di `wiki/data/articles.json`.

## Isi awal
- 100 artikel awal dalam 10 kategori; seluruhnya berstatus draf dan membutuhkan referensi tepercaya.
- Beranda ensiklopedia, pencarian, filter kategori, pembaca artikel, dialog akun, dan formulir kontribusi.
- Backend Express + SQLite: registrasi, login, logout, sesi cookie HTTP-only, pembuatan artikel, revisi, dan riwayat.

## Menjalankan backend
Memerlukan Node.js 20+ dan SQLite melalui paket better-sqlite3.

```sh
cd wiki/server
npm install
WIKI_SESSION_SECRET="$(openssl rand -hex 32)" NODE_ENV=production npm start
```

Tempatkan backend di server HTTPS dan atur reverse proxy agar endpoint `/api` pada origin yang sama diteruskan ke port aplikasi. Simpan `WIKI_SESSION_SECRET` sebagai secret lingkungan; jangan commit rahasia. Atur backup berkala untuk `wiki.sqlite`.

## Penting: GitHub Pages
GitHub Pages hanya menyajikan berkas statis dan tidak menjalankan Node.js atau SQLite. Karena itu, tampilan baca dan 100 artikel dapat berjalan di Pages, tetapi pendaftaran, login, penyimpanan kontribusi lintas pengguna, dan riwayat permanen baru aktif setelah backend di-deploy pada VPS/hosting server dan diproksikan ke `/api`. Tanpa backend, jangan anggap akun atau artikel tersimpan secara permanen.

## Keamanan dan tata kelola
- Kata sandi di-hash menggunakan bcrypt; cookie sesi HTTP-only, SameSite Strict.
- Gunakan HTTPS, secret acak kuat, pembatasan laju permintaan/WAF, backup, pemantauan, dan kebijakan privasi sebelum produksi.
- Backend ini merupakan fondasi awal, bukan pengganti audit keamanan dan moderasi.
- Jangan memasukkan data pribadi atau konten berhak cipta tanpa izin.
