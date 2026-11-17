# Integrasi Registri REIC OSMEDIA

## Sumber data
Katalog membaca langsung `scripts/html-reic-migration-manifest.txt` dari root repository. Tidak dibuat salinan massal komponen dan tidak menggandakan berkas REIC.

Snapshot registri yang diperiksa berisi **17.857 jalur .reic unik**:
- `aktif/`: 15.014
- `osmediavm/`: 1.510
- `vendordomain/`: 1.006
- `leksikon/`: 312
- direktori/root lain: 15

Jumlah sumber selain `osmediavm/` adalah **16.347 entri**. Sampel jalur `osmediavm/` pada manifest menghasilkan 404 pada branch produksi saat integrasi, sehingga kelompok itu sengaja tidak ditampilkan sebagai komponen aktif agar Explorer tidak mengarahkan pengguna ke berkas yang tidak tersedia. Entri tersebut tetap tercatat dalam manifest sumber; tidak dibuat ulang.

## Antarmuka
- Beranda OSMEDIA menampilkan 60 kartu pertama, tombol muat berikutnya, pencarian, dan tautan langsung ke REIC Explorer.
- Filter 150 menampilkan 150 entri awal dari kelompok `aktif/`.
- Filter 1.500 menampilkan 1.500 entri awal dari kelompok `aktif/`.
- Filter semua menampilkan seluruh 16.347 entri yang tidak berada di jalur `osmediavm/`.
- Explorer memakai paginasi 60 item, pencarian lintas nama/jalur, pembukaan sumber, pratinjau HTML/JSON/Markdown/teks, dan konfigurasi lokal per berkas.

## Batas dan validasi
- Daftar migrasi adalah inventaris jalur, bukan bukti bahwa setiap file berhasil di-fetch. Explorer menampilkan pesan kesalahan jika satu jalur tidak tersedia.
- Pengaturan konfigurasi disimpan pada localStorage browser.
- GitHub Pages tetap frontend statis; integrasi ini tidak mengaktifkan operasi OS, API, database, DNS, atau eksekusi kode server.
