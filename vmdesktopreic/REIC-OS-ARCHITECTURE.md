# VMDESKTOP REIC — Arsitektur Sistem Operasi

## Identitas
- Nama: VMDESKTOP REIC
- Pengembang: PlanetBintang
- Keluarga sistem: REIC OS
- Inti rancangan: REIC Kernel
- Mesin aplikasi: REIC Runtime
- Sistem berkas: REIC File System, dengan RILEMANAJER sebagai pengelola
- Basis data: REICDB

## Prinsip
VMDESKTOP REIC bukan tiruan Windows, macOS, atau distribusi Linux. Sistem mengambil pola interaksi desktop modern—jendela, launcher, pencarian, panel kontrol, notifikasi, pengelola berkas, dan aplikasi—tetapi menetapkan model layanan, identitas proses, format paket, API sistem, dan inti REIC sendiri.

## Lapisan arsitektur
1. **REIC Kernel** — rancangan inti untuk penjadwalan tugas, identitas proses, memori, perangkat, izin, dan komunikasi antarlayanan.
2. **REIC HAL** — lapisan abstraksi perangkat agar implementasi dapat dipindahkan antarperangkat keras.
3. **REIC Service Manager** — mengelola layanan latar, dependensi, status, dan pemulihan.
4. **REIC File System** — struktur berkas dan izin; RILEMANAJER menjadi antarmuka pengelolaan.
5. **REIC Runtime** — menjalankan aplikasi web REIC dan aplikasi sistem melalui kontrak API yang terdokumentasi.
6. **REICDB** — penyimpanan konfigurasi, metadata, indeks, dan data aplikasi.
7. **REIC Desktop Shell** — desktop, launcher, jendela, panel cepat, pencarian, dan notifikasi.
8. **REIC Application Framework** — kit antarmuka, API, paket, dan pusat aplikasi.

## Aplikasi bawaan
- RILEMANAJER
- REIC Browser
- REIC Terminal
- Pengaturan Sistem
- Pusat Aplikasi
- Galeri dan Perpustakaan
- Studio dan Agen AI
- Pembuat Dokumen
- Informasi Sistem

## Integrasi web yang sudah diterapkan
- `runtime.reicjs` menjadi jalur pembukaan aplikasi dan jendela desktop.
- `reic-os-core.js` menyediakan registri layanan, pelacakan proses, dan API integrasi untuk Kernel, Runtime, Process Manager, serta REICDB.
- `REICDB` memakai IndexedDB browser dengan ruang `files`, `apps`, `processes`, `settings`, `audit`, dan `kv`.
- RILEMANAJER menulis dan memulihkan indeks berkasnya melalui ruang `files` REICDB, dengan localStorage lama sebagai cadangan/migrasi.
- Data workspace aplikasi dan manifest paket juga dicadangkan ke REICDB.
- Launcher mengarahkan permintaan pembukaan aplikasi ke satu jalur runtime; modul Pengelola Proses dan Penyimpanan menampilkan status layanan.

## Batas implementasi saat ini
Halaman GitHub Pages menjalankan **desktop shell dan service-kernel berbasis web**. IndexedDB adalah penyimpanan persisten pada profil browser/perangkat, bukan penyimpanan server bersama. `REIC_API_BASE` dapat dipakai oleh klien kapasitas backend yang sudah tersedia, tetapi operasi CRUD server belum diklaim aktif tanpa layanan backend yang benar-benar terpasang. CSS dan JavaScript browser tidak dapat menggantikan kernel perangkat keras, melakukan boot mandiri, mengelola driver fisik, atau mengakses memori sistem seperti OS native. Untuk memperoleh kemampuan OS tingkat perangkat, REIC masih memerlukan backend/VM dan kemudian citra boot native, kernel, HAL, serta driver. Jangan menyebut lapisan web ini sebagai kernel native.

## Tahapan menuju OS mandiri
- Tahap 1: Desktop shell web, launcher, pencarian, jendela, dan aplikasi bawaan.
- Tahap 2: API layanan REIC, manajer proses aplikasi, REICDB, autentikasi, dan izin.
- Tahap 3: Backend perangkat/VM dengan HAL, service manager, dan sistem berkas nyata.
- Tahap 4: Boot image REIC OS, kernel native, driver, installer, pembaruan, dan pemulihan.
- Tahap 5: SDK, format paket aplikasi, repositori aplikasi, dan kompatibilitas perangkat.

## Kompatibilitas
REIC dapat mengadopsi pola penggunaan yang familier dari desktop lain tanpa menyalin identitas OS mereka. Kompatibilitas aplikasi dan driver harus disediakan melalui API atau lapisan kompatibilitas yang eksplisit, bukan diasumsikan otomatis.
