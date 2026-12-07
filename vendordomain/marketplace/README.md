# Domain Marketplace 051–075

Paket ini menambahkan 25 modul marketplace dan 250 file sistem fisik (10 per modul). Setiap modul berisi 2 REIC, 2 REICSS, 2 REICJS, 2 REICDB, dan 2 REICG.

## Portal
- `index.html`: katalog marketplace, pencarian RDAP, shortlist lokal, TLD directory, valuasi indikatif, dan informasi registry.
- `registry.json`: 25 modul dan pemetaan 250 file.
- `marketplace.js` / `marketplace.css`: UI bersama.

## Integrasi registry
- IANA: root zone/TLD coordination dan RDAP bootstrap untuk domain global.
- PANDI: registry namespace .id; gunakan WHOIS resmi/registrar .id yang berwenang.
- APNIC: IP address dan ASN RDAP; bukan domain registrar.

## Batas produksi
RDAP lookup adalah pemeriksaan informasi registry, bukan jaminan domain tersedia untuk dibeli. UI tidak membuat order palsu, tidak menampilkan harga rekaan, dan tidak melakukan pembayaran. Registrasi, transfer, renewal, lelang, escrow, reseller billing, dan transaksi broker memerlukan registrar/API partner, backend tenant, verifikasi identitas, payment gateway, audit, dan persetujuan operasional. API key/provider secret harus disimpan di server, tidak di browser.

Shortlist disimpan lokal pada browser dan dapat diekspor sebagai JSON. Valuasi menghasilkan skor indikatif, bukan appraisal pasar.


## Validasi integritas katalog

Jalankan pemeriksaan struktur dari root repository:

```bash
node vendordomain/marketplace/verify-marketplace.mjs
```

Gate ini memeriksa rentang ID 051–075, jumlah 25 modul, duplikasi kode dan path direktori, metadata, sepuluh nama file unik per modul, jumlah total 250 file, keamanan path, serta keberadaan seluruh file fisik yang terdaftar. Pemeriksaan tidak mengklaim bahwa registrar, transaksi, pembayaran, atau provider DNS telah terhubung. Jalankan gate ini sebelum perubahan katalog dan sebelum publikasi.
## Runtime modul dinamis

`module-runtime.js` dimuat setelah `marketplace.js`. Saat pengguna membuka `?module=NNN`, runtime membaca metadata modul dari `registry.json`, mengambil sepuluh file REIC dari direktori modul, lalu menampilkan hasil pemeriksaan pemuatan dan ringkasan definisi modul. Indikator file berhasil dimuat tidak berarti provider/registrar aktif; adapter eksternal tetap nonaktif sampai backend dan kredensial resmi dikonfigurasi.
