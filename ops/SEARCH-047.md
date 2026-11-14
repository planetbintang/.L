# PROMPT 047 — Pencarian Global PlanetBintang

Status: **audit dan rancangan; belum menjadi indeks produksi**  
Basis audit: `work/prompt-046-publishing-revisions`.

## 1. Audit implementasi yang ditemukan

### Pencarian global

- `index.html` menyediakan route `#cari`, form `globalSearchForm` dan `safariStartForm`, tab SEMUA/DOMAIN/REFERENSI WEB, daftar hasil, serta status `aria-live`.
- `search-page.js` menyinkronkan input bilah atas, beranda, dan halaman pencarian. Pencarian menuju `#cari`; tautan hasil mempertahankan route tersebut dan menampilkan tujuan pada area tampilan internal.
- Sumber yang dikonfigurasi: `./data/domain-registry.nz`, shard AL.L `https://raw.githubusercontent.com/planetbintang/al.l/io/data.media/domain-000001.jsonl`, dan Wikipedia API `https://en.wikipedia.org/w/api.php`.
- Parser JSONL memvalidasi format domain, menggabungkan dua sumber domain, dan menghilangkan duplikasi berdasarkan domain. Kegagalan sumber ditangani terpisah.
- Pencocokan domain hanya memakai `includes()`; belum ada normalisasi aksen, tokenisasi, pencarian judul/deskripsi/tag, atau pemeringkatan.
- UI memuat 12 hasil per langkah, tetapi hasil domain dipotong lebih dahulu menjadi 60. Ini bukan pagination server-side dan tidak menjamin cakupan seluruh indeks.
- URL langsung ditampilkan sebagai input pengguna, bukan hasil verifikasi DNS, TLS, registrasi, atau keterjangkauan.
- Hasil terpilih dimuat dalam iframe; kebijakan CSP/X-Frame-Options tujuan dapat menolak iframe.
- `data/domain-registry.nz` yang diperiksa hanya berisi tujuh baris, termasuk `example.com`, `example.org`, `example.net`, `localhost`, dan kandidat konfigurasi. Ini bukan registri .NZ otoritatif atau indeks domain lengkap.
- File domain tersebut tidak memiliki waktu generasi, checksum, versi skema, jumlah total shard, atau status kesegaran.
- Belum ditemukan filter kategori untuk indeks konten umum atau modal mesin pencari Google/DuckDuckGo. Referensi web yang aktif adalah Wikipedia.

### Pencarian GALERI

- `galeri/index.html` menyediakan pencarian header/koleksi, filter kategori/tipe, dan pengurutan.
- `filterItems()` memfilter kartu DOM yang sudah dimuat berdasarkan kategori, tipe, dan teks judul/deskripsi; ini pencarian lokal browser, bukan indeks server.
- Feed publik opsional memanggil `GET /api/v1/public/media?limit=100` hanya jika API origin dikonfigurasi. Kartu yang diterima harus memiliki `id`, `title`, dan `public_url`.
- Judul dan deskripsi media server masuk ke pencarian lokal; alt text gambar diisi dari judul, bukan field alt text terpisah.
- Backend, otorisasi, filter status publik, pagination server, dan pembaruan indeks tidak dapat diverifikasi dari frontend. Parameter `limit=100` bukan bukti pembatasan aman di server.
- Kartu lokal/demo tidak boleh dipromosikan otomatis menjadi hasil indeks publik.

## 2. Sumber indeks yang diizinkan

Sumber kandidat publik:
1. Manifest/katalog domain yang ditetapkan publik, memiliki pemilik sumber, skema, waktu generasi, dan checksum.
2. Katalog AL.L yang secara eksplisit dipublikasikan dan hanya berisi metadata publik.
3. Halaman/sistem PlanetBintang berstatus publik dengan URL kanonis.
4. Media GALERI yang dikembalikan endpoint publik setelah server memastikan status `published`.
5. Referensi pihak ketiga yang diberi label eksternal.

Jangan indeks repositori privat, file privat, profil akun, data sesi, token, media draft/pending review/rejected/needs revision/archived/withdrawn/deleted, konten admin, demo, placeholder, atau metadata internal. Daftar repositori GitHub yang memuat metadata privat bukan sumber konten pencarian publik.

## 3. Kontrak indeks yang direkomendasikan

Gunakan manifest berversi dan shard yang dihasilkan proses tepercaya. Bentuk konseptual:

```json
{
  "schemaVersion": 1,
  "generatedAt": "ISO-8601 UTC",
  "source": "planetbintang-public-index",
  "recordCount": 0,
  "shards": [
    { "path": "shards/public-0001.jsonl", "recordCount": 0, "sha256": "..." }
  ]
}
```

Record publik sebaiknya memiliki `id` stabil, `type`, `title`, `description`, `tags`, `filename` bila publik, `altText`, `canonicalUrl`, `category`, `publishedAt`, `updatedAt`, dan visibilitas/status publik eksplisit. Jangan mengirim record privat lalu mengandalkan filter browser; penyaringan publik harus terjadi saat ingest dan/atau di server.

## 4. Normalisasi dan relevansi

Normalisasi query dan field secara konsisten:
- Unicode NFKD dan penghilangan combining marks untuk pencarian aksen-insensitif;
- trim, collapse whitespace, dan case-folding locale konsisten;
- normalisasi tanda hubung/spasi tanpa mengubah URL kanonis;
- tokenisasi untuk frasa dan kata;
- teks asli tetap digunakan untuk tampilan.

Urutan relevansi yang disarankan: kecocokan judul/frasa, judul token, tag, nama file, deskripsi, lalu alt text. Beri bobot kecocokan persis dan awalan. Jangan mengklaim relevansi semantik tanpa mesin pencari yang mendukungnya.

Saran koreksi hanya boleh berasal dari kosakata/indeks yang benar-benar dimuat. Jika tidak ada kandidat, tampilkan status kosong yang jujur; jangan membuat hasil sintetis.

## 5. Filter, pagination, dan tautan

- Filter tipe/kategori hanya ditampilkan jika jenis data benar-benar tersedia pada indeks.
- Pagination memakai cursor/offset server yang stabil; batas halaman ditetapkan server. Jangan mengunduh seluruh indeks ke browser lalu menyebutnya pagination server.
- Tautan internal memakai URL kanonis domain Pages PlanetBintang dan mempertahankan route `#cari` saat hasil dibuka di area pencarian.
- Tautan eksternal diberi label sumber dan domain tujuan. Jangan menyamarkan tujuan atau menjamin iframe akan berhasil.
- Jumlah hasil harus berasal dari hasil yang benar-benar diterima, bukan perkiraan total indeks.

## 6. Pembaruan dan kesegaran

- Bangun ulang indeks hanya dari sumber publik yang disetujui setelah create/update/publish/withdraw/delete.
- Konten baru masuk setelah validasi status publik.
- Penarikan/perubahan visibilitas harus menghapus record dari indeks publik sesuai SLA yang terukur.
- Manifest mencatat `generatedAt`, `recordCount`, versi skema, dan checksum shard.
- UI menampilkan waktu generasi dan status TERBARU/KEDALUWARSA/TIDAK TERSEDIA berdasarkan ambang yang ditetapkan pemilik.
- Jika manifest hilang atau kedaluwarsa, tampilkan peringatan; jangan menyebut indeks segar.
- Pipeline backend/CI pembangun indeks belum ditemukan pada source yang diaudit; pembaruan otomatis belum aktif.

## 7. Privasi, keamanan, dan kinerja

- Gunakan allowlist publik, bukan dump seluruh repositori/database.
- Validasi tipe, panjang field, URL, dan status saat ingest.
- Escape teks saat render; jangan masukkan snippet mentah sebagai HTML.
- Batasi query, ukuran halaman, jumlah hasil, ukuran shard, dan timeout.
- Jangan simpan query sensitif di URL, log publik, atau penyimpanan persisten. Penyimpanan sesi saat ini harus tetap opsional.
- Server GALERI wajib memastikan media publik; klien tidak dapat menjadi batas keamanan.
- Untuk API eksternal, dokumentasikan endpoint, atribusi, batas penggunaan, CORS, dan kebijakan privasi. Wikipedia API adalah sumber pihak ketiga yang terlihat saat audit; Google/DuckDuckGo belum terintegrasi sebagai sumber hasil.
- Optimalkan ponsel: input fleksibel, filter dapat membungkus, hasil satu kolom, target sentuh memadai, serta status loading/empty/error yang terbaca pembaca layar.

## 8. Matriks pengujian penerimaan

| Area | Uji | Kriteria lulus |
|---|---|---|
| Normalisasi | Kapitalisasi, spasi ganda, aksen | Query setara menemukan record sama |
| Relevansi | Judul, tag, filename, deskripsi, alt text | Urutan sesuai bobot terdokumentasi |
| Filter | Tipe dan kategori | Tidak ada record di luar filter |
| Kosong | Query tanpa kecocokan | Status kosong, tanpa hasil palsu |
| Pagination | Lebih dari satu halaman | Tidak duplikat/hilang; batas server dipatuhi |
| URL | Klik hasil internal | Tetap di domain PlanetBintang dan route pencarian |
| Privasi | Draft/private/withdrawn | Tidak muncul di indeks publik |
| Perubahan | Publish/update/withdraw | Manifest dan hasil berubah sesuai SLA |
| Kesegaran | Manifest lama/hilang | Status kedaluwarsa/tidak tersedia tampil |
| Ketahanan | Satu sumber gagal | Sumber lain tetap berjalan; kegagalan dilabeli |
| GALERI | Feed publik dan kartu demo | Hanya record publik yang disahkan server |
| Seluler | Layar kecil dan keyboard | Kontrol dapat digunakan tanpa overflow |

## 9. Batas penerapan Prompt 047

Dokumen ini menyelesaikan audit dan menetapkan kontrak aman. Indeks global penuh belum dapat dinyatakan selesai karena katalog domain masih berupa data kecil/contoh tanpa metadata kesegaran; generator/pipeline backend tidak terverifikasi; backend GALERI dan kebijakan akses server tidak tersedia untuk pemeriksaan; pagination server dan API pencarian publik belum dapat diuji.

Implementasi berikutnya harus dimulai dengan menetapkan sumber indeks publik dan generator yang dapat diverifikasi. Jangan menambah data dummy, mengindeks repositori privat, atau mengklaim fitur yang belum didukung.

## 10. Checklist

- [x] Audit pencarian global dan GALERI.
- [x] Catat sumber eksternal yang digunakan.
- [x] Dokumentasikan batas data contoh, pagination, dan kesegaran.
- [x] Tetapkan kebijakan publik/privat dan kontrak indeks.
- [x] Susun matriks uji relevansi dan keamanan.
- [ ] Generator indeks publik dan pipeline pembaruan terverifikasi.
- [ ] API pencarian/pagination server teruji.
- [ ] Filter lintas konten dan integrasi GALERI tervalidasi.
