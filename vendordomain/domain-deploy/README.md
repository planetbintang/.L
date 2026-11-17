# PlanetBintang Domain Deploy Center

Dashboard internal VendorDomain untuk mengelola 15 slot domain kustom GitHub Pages.

## File
- `index.html`: UI registri 15 slot, pengisian hostname/repository, penyimpanan lokal, ekspor JSON, dan template DNS.
- `registry.json`: konfigurasi awal 15 slot, DNS target GitHub Pages, kebijakan verifikasi dan status.
- `README.md`: petunjuk operasional.

## Status dan batasan
Seluruh 15 slot dibuat sebagai konfigurasi awal. Tidak ada hostname/domain aktual yang diasumsikan atau didaftarkan. Registri awal menggunakan hostname `null`, repositori `null`, dan status deployment belum dikonfigurasi. Dashboard menyimpan editan di localStorage browser dan menyediakan ekspor JSON; dashboard ini belum menulis perubahan ke GitHub atau registrar.

## Aktivasi setiap domain
1. Pastikan domain telah dimiliki dan akses DNS registrar tersedia.
2. Isi hostname dan repository `owner/repo` pada slot.
3. Aktifkan GitHub Pages pada repositori terkait dan pilih branch/path build yang benar.
4. Tambahkan custom domain melalui Settings → Pages. Ambil token TXT verifikasi dari GitHub; jangan membuat token sendiri.
5. Terapkan DNS sesuai jenis domain. Apex memakai A records GitHub Pages; `www` memakai CNAME ke `planetbintang.github.io`. Sesuaikan target CNAME bila GitHub Pages memberi target khusus.
6. Tambahkan file `CNAME` pada root sumber Pages dengan isi hostname yang tepat.
7. Tunggu propagasi, verifikasi domain, lalu aktifkan Enforce HTTPS setelah sertifikat tersedia.
8. Catat hasil pemeriksaan dan ubah status hanya setelah bukti berhasil.

## Referensi
- https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site
- https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages

## Keamanan
Jangan menyimpan token GitHub, API key registrar, kredensial DNS, atau private key di file frontend/JSON yang dipublikasikan. Operasi DNS dan perubahan repository memerlukan backend terautentikasi, persetujuan Owner, audit, serta uji per domain.
