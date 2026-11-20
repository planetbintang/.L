# Filesystem virtual PlanetBintang

VMDESKTOPREIC sekarang menampilkan kategori **BOOT / IMAGE / ISO** pada Filemanajer. Kategori ini menyediakan pagination, pencarian, detail node, dan metadata export untuk 16.000.000 node logis.

Node dibangkitkan deterministik saat halaman dibuka. Repository dan browser tetap menyimpan `physicalFiles: 0`; ini mencegah jutaan atau puluhan juta file fisik memenuhi GitHub Pages, image, atau disk host.

Sumber virtual:

- 1.000.000 slot bootloader
- 5.000.000 slot filesystem image
- 10.000.000 slot katalog ISO

Angka tersebut adalah kapasitas indeks virtual, bukan klaim bahwa seluruh file fisik atau sektor image sudah tersedia. Artifact nyata seperti ISO bootable tetap direferensikan sebagai metadata dan harus dipasang/diimpor secara eksplisit untuk dibaca.

Implementasi utama:

- `filemanajer/boot-images-manifest.json`
- `filemanajer/boot-image-ui.reicjs`
- `filemanager-app.js`
