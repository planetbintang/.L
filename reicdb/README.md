# REICDB — Fondasi Data PlanetBintang

REICDB pada tahap ini adalah **kontrak data dan adapter cache lokal browser**, bukan database server multi-pengguna.

## Prompt 016–020

1. **016 — Arsitektur REICDB:** pisahkan kontrak data, cache browser, dan sumber data server.
2. **017 — Skema dan entitas:** gunakan envelope record berversi dengan ID stabil, waktu ISO-8601, revisi, dan payload terstruktur.
3. **018 — Migrasi:** migrasi berurutan, tercatat, transaksional, dan tidak menghapus data secara diam-diam.
4. **019 — Penyimpanan:** gunakan IndexedDB untuk cache lokal; jangan menyimpan kredensial, token, atau otorisasi.
5. **020 — Backup dan pemulihan:** ekspor data lokal dengan metadata versi; uji pemulihan sebelum migrasi destruktif.

## Struktur

- `schema/v1/record.schema.json` — JSON Schema envelope.
- `migrations/0001_core_registry.md` — spesifikasi migrasi awal.
- `client/reicdb.js` — adapter IndexedDB browser.
- `README.md` — kontrak, batas, dan prosedur.

## Batas penggunaan

- Data IndexedDB hanya ada pada browser/perangkat itu; tidak otomatis sinkron antar pengguna atau perangkat.
- Data lokal dapat dihapus oleh pengguna atau browser.
- Jangan menyimpan password, token, session ID, private key, atau role admin.
- Operasi admin, data galeri bersama, akun, dan transaksi tetap membutuhkan API/backend dengan autentikasi serta otorisasi server-side.
- GitHub Pages tidak menyediakan runtime database server.
- Adapter ini belum dihubungkan ke aplikasi utama agar tidak menggantikan penyimpanan yang sedang dipakai atau mengubah perilaku produksi secara diam-diam.

## Cara menggunakan cache lokal

Muat `client/reicdb.js` pada halaman yang memang membutuhkan cache lokal. Kemudian:

```js
await REICDB.putRecord({
  id: "sample:001",
  entity: "sample",
  schemaVersion: 1,
  data: { title: "Contoh cache lokal" }
});
const item = await REICDB.getRecord("sample:001");
const backup = await REICDB.exportBackup();
```

## Backup

`exportBackup()` menghasilkan objek JSON untuk cache lokal saja. Aplikasi pemanggil bertanggung jawab mengunduh/menyimpan file backup dengan persetujuan pengguna. Jangan menganggap ekspor lokal sebagai backup server.

## Pemeriksaan sebelum integrasi

- [ ] Tetapkan pemilik data dan klasifikasi sensitivitas setiap entitas.
- [ ] Tentukan API server untuk data bersama.
- [ ] Tambahkan validasi payload di server.
- [ ] Uji migrasi pada salinan backup.
- [ ] Uji konflik revisi dan sinkronisasi lintas perangkat di backend.
- [ ] Uji ekspor dan pemulihan pada browser yang didukung.
- [ ] Tetapkan retensi, penghapusan, dan audit log server.
