# Prompt 142 — Standarisasi REIC

Status: perubahan inti diterapkan pada branch `io`.

## Cakupan perubahan

Berkas yang diperbarui: `reic-core.reicjs` (versi 2.1.0).

1. **Pemisahan lapisan:** standar format tetap `.reic` untuk struktur/metadata, `.reicss` untuk gaya, dan `.reicjs` untuk perilaku.
2. **Konvensi nama modul:** registrasi menerima nama lowercase dengan huruf, angka, dan tanda hubung; panjang 2–64 karakter.
3. **Pencegahan tabrakan registry:** nama modul yang sudah terdaftar tidak dapat ditimpa diam-diam; registrasi kedua menghasilkan error eksplisit.
4. **Validasi props:** API `validateProps(required, props)` memeriksa properti wajib dan mengembalikan `{ valid, missing }` tanpa mengubah objek input.
5. **Validasi definisi:** definisi modul harus berupa objek biasa/non-array.
6. **Paginasi profil:** keluarga yang tidak dikenal menghasilkan daftar kosong; offset dan limit dinormalisasi sebagai bilangan bulat aman.
7. **Global namespace:** core tidak lagi menimpa global `REICCore` yang sudah ada dengan versi berbeda. Modul tetap tersedia melalui ES module exports.
8. **Metadata versi:** versi core dinaikkan ke `2.1.0`; versi modul yang diregistrasikan mengikuti versi core.

## Kontrak API baru

```js
const result = REICCore.validateProps(["title", "items"], {
  title: "Galeri",
  items: []
});
// { valid: true, missing: [] }
```

```js
REICCore.register("gallery-panel", {
  description: "Panel galeri"
});
// Registrasi nama yang sama untuk kedua kalinya ditolak.
```

## Batas kompatibilitas

- API yang sudah ada (`resolve`, `register`, `list`, `inspect`, `activate`) dipertahankan.
- Perubahan perilaku yang disengaja: registrasi nama duplikat sekarang ditolak, bukan ditimpa. Pemanggil yang sebelumnya mengandalkan overwrite perlu memakai nama modul berbeda atau mengelola pembaruan secara eksplisit.
- Tidak ada file komponen massal, placeholder, atau dependensi eksternal yang ditambahkan.
- Standar pasangan file tetap berlaku untuk komponen baru dan migrasi terencana; tidak dilakukan rename massal.

## Verifikasi dan pekerjaan tersisa

- Perubahan tersimpan pada branch `io`; verifikasi blob/commit dilakukan setelah penulisan.
- Eksekusi Node/browser dan pengujian regresi runtime belum dijalankan dalam sesi ini. Jangan menganggap Prompt 142 lulus uji runtime hanya berdasarkan commit.
- Sebelum rilis, jalankan `python3 scripts/check-reic-global-standard.py`, pemeriksaan sintaks JavaScript, lalu uji integrasi komponen yang menggunakan `REICCore.register`.
- Audit berikutnya harus memetakan seluruh pemanggil `register` dan memastikan tidak ada yang sengaja mendaftarkan nama sama.
