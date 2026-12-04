# REIC Bulk Catalog

Generator untuk tiga target yang diminta:
- 510 descriptor modul pada batch pertama.
- 1.000 descriptor modul pada batch kedua.
- 2.500.000 record katalog, dibagi menjadi shard JSONL berisi maksimum 10.000 record per file.

**Catatan format:** 2,5 juta record bukan 2,5 juta file Git individual. Katalog dipecah menjadi 250 file JSONL agar dapat diproses, divalidasi, dan diunduh tanpa membebani Git history dengan jutaan blob. Dua batch modul menghasilkan 1.510 file descriptor terpisah saat workflow berjalan.

Jalankan lokal:

```bash
node vmdesktopreic/layers/generated/build-reic-bulk-catalog.mjs --modules-a 510 --modules-b 1000 --records 2500000 --shard-size 10000 --out dist/reic-bulk
```

GitHub Actions workflow `.github/workflows/reic-bulk-catalog.yml` membangun dan memvalidasi hasil sebagai artifact `reic-bulk-catalog` (retensi 14 hari). File hasil build tidak dimasukkan ke Git commit agar ukuran repositori dan riwayat Git tetap terkendali.
