# Prompt 143 — Fondasi REICDB

Status: fondasi penyimpanan browser diterapkan di branch `io`.

## Audit kondisi awal

- Belum ditemukan implementasi yang secara eksplisit bernama REICDB melalui pencarian kode repositori.
- `data/system-registry.json` dan `data/system-root-map.json` sudah menyediakan metadata registry serta prinsip data bersama.
- Dokumen root map menyatakan bahwa GitHub Pages menyajikan file statis dan penyimpanan lintas pengguna membutuhkan backend terautentikasi.
- Karena itu implementasi tahap ini dibatasi sebagai adapter IndexedDB pada browser dengan cakupan same-origin. Ini bukan database server, sinkronisasi cloud, atau kontrol akses lintas pengguna.

## Artefak yang dibuat

- `reicdb-core.reicjs`: adapter IndexedDB dengan API create, put, get, remove, list, clear, close, inspect.
- `reicdb.reic`: manifest kontrak dan batas keamanan.

## Kontrak record

Setiap record wajib memiliki `dataId`, `schemaVersion`, `owner`, `sourceSystem`, `createdAt`, `classification`, `retentionPolicy`, `integrityHash`, dan `accessPolicy`.

## Batas keamanan

- Jangan menyimpan password, token, private key, atau secret di penyimpanan browser.
- `accessPolicy` merupakan metadata deklaratif, bukan mekanisme otorisasi.
- Data IndexedDB hanya tersedia pada profil browser/origin yang sama; tidak otomatis tersedia ke perangkat atau pengguna lain.
- `clear()` menghapus seluruh record dalam object store yang dikonfigurasi; panggil hanya melalui aksi aplikasi yang memang berwenang.
- Tidak ada migrasi otomatis, pengiriman data jaringan, atau penghapusan data aplikasi lama.

## Contoh penggunaan

```js
import REICDB from "./reicdb-core.reicjs";

const db = REICDB.create();
await db.put({
  dataId: "sample-001",
  schemaVersion: 1,
  owner: "planetbintang",
  sourceSystem: "reic-demo",
  createdAt: new Date().toISOString(),
  classification: "internal",
  retentionPolicy: "owner-defined",
  integrityHash: "sha256:replace-with-computed-digest",
  accessPolicy: "same-origin-local"
});
const saved = await db.get("sample-001");
```

Contoh di atas menunjukkan bentuk kontrak, bukan bukti checksum telah dihitung. Pemanggil wajib menghitung dan memverifikasi hash secara terpisah sebelum mempercayai data.

## Verifikasi

- File baru dibaca kembali setelah commit dan dibandingkan dengan sumber yang ditulis.
- Pengujian browser/IndexedDB belum dijalankan dalam sesi ini.
- Integrasi ke modul File Manager atau dashboard belum diaktifkan agar penyimpanan lokal tidak mengubah perilaku aplikasi produksi secara tidak sengaja.
