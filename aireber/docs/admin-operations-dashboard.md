# Prompt 210 — Dashboard admin operasional AIREBER

Status: **diterapkan sebagian sesuai kemampuan backend yang sudah ada**  
Area: `aireber/src/routes/account.tsx`, `aireber/src/routes/api.account.ts`, `aireber/src/styles.css`

## Hasil audit

- Dashboard admin sudah berada di bagian Dashboard pada `/account`; tidak dibuat route admin baru.
- Sumber anggota: endpoint `GET /api/account?action=members`, dibatasi izin `members:read`.
- Sumber penggunaan: endpoint `GET /api/account?action=usage`; daftar event dan ringkasan kuota mengikuti batas hasil API.
- File Manager akun hanya menyimpan konten teks ke registri database dengan kepemilikan per akun. Ini bukan unggahan binary/object storage.
- Tidak ditemukan alur publikasi konten pada Account Center yang diaudit.
- Penghapusan file akun bersifat hapus dari registri; tidak ditemukan daftar trash/soft-delete untuk ditampilkan.
- Tidak ada data transaksi pembayaran terverifikasi. Paket anggota tidak boleh ditafsirkan sebagai pendapatan.

## Perubahan Prompt 210

1. **Menu admin:** navigasi dikelompokkan menjadi “Akun & Preferensi” dan “Workspace & Operasi”.
2. **Metrik terverifikasi:** dashboard menampilkan jumlah anggota, anggota aktif, anggota ditangguhkan, paket non-free, dan jumlah event penggunaan yang termuat dari API. Angka estimasi pendapatan dihapus.
3. **Status sumber:** snapshot diberi waktu pembaruan; tombol “Perbarui data” memuat ulang data dari API.
4. **Live/cache/demo:** metrik diberi penjelasan bahwa nilainya merupakan snapshot API, bukan data demo atau hitungan real-time yang dijamin.
5. **Menu File Manager:** tetap diarahkan ke formulir penyimpanan teks yang memang tersedia; tidak diberi label unggah binary.
6. **Publikasi:** tidak ditambahkan tombol publikasi karena endpoint/alur publikasi tidak tersedia pada Account Center yang diaudit.
7. **File terhapus:** tidak menampilkan trash fiktif; fitur pemulihan file belum tersedia pada registri yang ada.
8. **Aksi berisiko:** perubahan paket/status anggota meminta konfirmasi dan menjelaskan bahwa kuota di-reset. Penghapusan file yang sudah ada juga meminta konfirmasi.
9. **Umpan balik:** hasil sukses/gagal tetap disampaikan melalui area status; pemuatan ulang dan penyimpanan anggota memakai status sibuk.
10. **Sidebar:** navigasi dapat diciutkan dan dibuka kembali.
11. **Keyboard:** tombol navigasi, konfirmasi, dan aksi menggunakan elemen button native; toggle sidebar mengumumkan `aria-expanded`.
12. **Empty state:** daftar anggota kosong memiliki pesan khusus. Empty state file dan aktivitas yang sudah ada tetap dipertahankan.
13. **Aksi nyata:** shortcut dashboard hanya menuju panel yang tersedia; tidak ditambahkan tombol tanpa handler.
14. **Responsif:** aturan layout sidebar dan toolbar admin ditambahkan untuk layar kecil; perlu verifikasi visual di perangkat nyata.
15. **Backend tertunda:** unggahan binary, publikasi, trash/restore, transaksi pembayaran, dan laporan audit admin lintas pengguna tetap ditandai belum tersedia, bukan disimulasikan.

## Batas keamanan dan data

- Endpoint ringkasan penggunaan admin kini memeriksa izin `members:read` melalui peta izin server sebelum mengembalikan data lintas anggota.
- Data anggota dan penggunaan masih dibatasi jumlah hasil oleh query API; angka pada dashboard bukan total historis tanpa batas.
- Paket non-free hanya menunjukkan konfigurasi paket akun. Tidak ada bukti pembayaran, invoice, atau penerimaan dana di sumber ini.
- Dashboard memerlukan sesi AIREBER yang valid dan backend/database aktif. GitHub Pages statis sendiri tidak menjalankan endpoint server tersebut.

## Verifikasi dan pekerjaan tersisa

- Perubahan kode telah dikirim ke branch kerja dan perlu review melalui PR #75.
- Build/test belum dijalankan pada checkout penuh; `aireber/package.json` hanya menyediakan script `dev`, `build`, dan `build:github-pages`, tanpa script test/typecheck.
- Jalankan build AIREBER dan uji manual dengan akun admin serta member pada deployment staging.
- Pastikan akun member tidak dapat membaca metrik lintas anggota atau menjalankan `update-member`.
- Uji toggle sidebar dengan keyboard, tampilan ponsel, empty state, konfirmasi reset kuota, dan kegagalan API.

Tidak ada perubahan pada branch produksi `io`, database produksi, secret, deployment, atau publikasi Pages.
