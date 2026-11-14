# REICDB — Fondasi Database PlanetBintang

REICDB ditetapkan sebagai target database utama GALERI dan sistem PlanetBintang. Dokumen ini mendefinisikan kontrak dan tahapan implementasi; dokumen ini **bukan klaim bahwa mesin REICDB native telah selesai atau aktif**.

## Prinsip arsitektur

- REICDB dimiliki dan diberi versi oleh PlanetBintang.
- Skema deklaratif disimpan sebagai kontrak `.reic`.
- Data berada pada volume privat REIC Server, di luar web root.
- Mesin wajib menyediakan transaksi atomik, WAL tahan-crash, indeks, constraint, penguncian multi-proses, checksum, backup konsisten, dan pemulihan.
- Adapter aplikasi menjadi satu-satunya jalur akses data; endpoint tidak boleh mengakses berkas database secara langsung.
- PostgreSQL tetap menjadi sumber data produksi yang ada sampai migrasi dan cutover disetujui.

## Koleksi inti GALERI

`users`, `profiles`, `sessions`, `folders`, `files`, `storage_quotas`, `media`, dan `audit_events`.

Kredensial tetap berupa hash; token sesi disimpan sebagai hash; relasi pemilik dan status publikasi harus dipertahankan. Konten publik hanya boleh berasal dari media berstatus `published` dengan unggahan lengkap.

## Tahapan implementasi

1. Spesifikasi kontrak dan versi skema.
2. Implementasi engine REICDB dan driver Node.js.
3. Pengujian transaksi, crash recovery, konkurensi, indeks, dan constraint.
4. Ekspor snapshot PostgreSQL yang konsisten tanpa mengubah sumber.
5. Transformasi dan impor ke REICDB.
6. Rekonsiliasi jumlah baris, checksum, relasi, kuota, sesi, dan status media.
7. Uji kompatibilitas seluruh API GALERI.
8. Cutover pada maintenance window dengan sumber lama read-only dan rencana rollback.
9. Penghapusan PostgreSQL hanya setelah penerimaan migrasi dan backup terverifikasi.

## Status saat ini

- Kontrak REICDB: ditetapkan.
- Mesin REICDB native: belum diimplementasikan.
- Driver dan adapter GALERI: belum dialihkan.
- Migrasi data: belum dijalankan.
- PostgreSQL: masih digunakan oleh backend GALERI yang ada.
- Produksi: tidak boleh dianggap telah berpindah.

## Larangan keselamatan

Tidak boleh mengganti nama dependency atau variabel lingkungan saja lalu menyebut sistem sudah memakai REICDB. Tidak boleh menghapus database sumber, melakukan dual-write produksi, atau mengalihkan trafik sebelum semua release gate lulus.
