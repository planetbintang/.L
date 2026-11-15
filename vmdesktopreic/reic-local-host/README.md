# REIC Local Host, Penyimpanan, Domain, dan Integrasi Infrastruktur

## Sasaran
Menyediakan host lokal REIC pada `127.0.0.1:8787`, penyimpanan lokal yang dibatasi ke direktori data, serta adaptor untuk daftar repositori GitHub publik dan privat. Token GitHub hanya berada di lingkungan server.

## Menjalankan host lokal
1. Pasang Node.js 20 atau lebih baru.
2. Salin `.env.example` menjadi `.env` dan isi token fine-grained GitHub.
3. Berikan izin minimum: Metadata read-only dan Contents read-only untuk repositori yang dibutuhkan; pilih semua repositori yang memang harus diakses.
4. Jalankan dengan pemuatan variabel lingkungan: `node --env-file=.env server.mjs`.
5. Uji `http://127.0.0.1:8787/health`.
6. Buka VMDESKTOPREIC, aplikasi **Host Lokal REIC**, lalu masukkan alamat host tersebut.

Token tidak boleh ditaruh pada HTML, JavaScript frontend, konfigurasi publik, atau commit Git. Jangan gunakan token klasik dengan cakupan luas jika token fine-grained dapat dipakai.

## API
- `GET /health`: pemeriksaan kesehatan host.
- `GET /api/reic/storage?path=.`: daftar berkas pada akar penyimpanan.
- `GET /api/reic/github/repos`: repositori yang dapat dibaca token untuk pemilik `planetbintang`, termasuk status publik/privat.
- `GET /api/reic/github/tree?repo=.L&ref=io&path=vmdesktopreic`: isi direktori repositori.

Server lokal membatasi bind ke loopback, memvalidasi traversal jalur, hanya menerima GET, dan tidak menyediakan operasi tulis/hapus. Perluasan operasi tulis harus ditambahkan dengan autentikasi, audit, CSRF protection, dan validasi terpisah.

## Nginx dan Apache
Contoh reverse proxy tersedia di `host-adapters/nginx/reic.conf` dan `host-adapters/apache/.htaccess`. Konfigurasikan TLS pada virtual host produksi, bukan dengan membuka port Node ke internet secara langsung.

## Cloudflare
Cloudflare DNS/proxy dapat mengarahkan nama host ke origin yang dikelola. Template Worker menyediakan proxy GitHub terautentikasi; pasang `GITHUB_TOKEN`, `GITHUB_OWNER`, dan `ALLOWED_ORIGINS` sebagai secret/variable Worker. R2 cocok untuk objek, D1 untuk metadata/indeks; keduanya opsional dan belum dibuat otomatis oleh template.

## Verisign dan standar domain
Verisign berperan sebagai operator registry untuk TLD tertentu. Integrasi registry umumnya melalui registrar terakreditasi dengan protokol EPP dan ketentuan kontrak; tidak ada endpoint publik universal untuk mengelola semua domain. Template ini hanya menetapkan lapisan DNS/registry adapter dan standar RFC 1034/1035 serta DNSSEC RFC 4033–4035. Jangan mengklaim registrasi domain aktif sebelum kredensial registrar dan lingkungan uji tersedia.

## GlobalCert dan TLS
Profil GlobalCert dicatat sebagai penyedia sertifikat yang diminta. Otomatisasi hanya dapat diaktifkan bila layanan/produk yang digunakan menyediakan ACME atau API penerbitan yang terdokumentasi. Simpan private key di host, pantau masa berlaku, dan gunakan TLS 1.2 atau lebih baru. Tidak ada sertifikat yang diterbitkan oleh perubahan repositori ini.

## Batasan GitHub Pages
GitHub Pages adalah hosting statis. Ia tidak menjalankan Node.js, PHP, Nginx, atau Apache. Untuk daftar privat, desktop memanggil host lokal atau Worker yang dikonfigurasi pemilik. Tanpa backend terautentikasi, browser hanya dapat menampilkan repositori publik.

## Aktivasi komponen
Berkas sumber tidak otomatis dieksekusi hanya karena berada dalam folder. REIC hanya memuat komponen yang terdaftar dalam manifest dan lolos validasi. REICSS diperlakukan sebagai gaya; REICJS sebagai modul dengan izin eksplisit; HTML/MD/JSON ditampilkan sebagai konten. Skrip tak dikenal tidak dijalankan otomatis.
\n\n## Mesin Pencari REIC\n\nEndpoint `GET /api/reic/search?q=kata-kunci` menggabungkan indeks teks file pada root repositori dan direktori data lokal, hasil Wikipedia Indonesia, serta repositori GitHub publik. Jika `GITHUB_TOKEN` aktif dan memiliki izin pencarian konten yang sesuai, layanan juga mencoba pencarian kode pada repositori PlanetBintang yang dapat diakses token. Pencarian web Bing aktif bila `BING_SEARCH_KEY` diisi dengan kunci Bing Web Search API yang sah. Tanpa kunci itu, hasil sumber lain tetap tersedia. Atur `REIC_SEARCH_ROOTS` sebagai daftar direktori lokal dipisahkan koma (default `../../,./data` ketika server dijalankan dari folder ini). Indeks mengecualikan `.git`, `node_modules`, berkas `.env`, kunci privat, dan berkas di atas batas ukuran.\n\nPencarian hanya membaca konten teks; tidak menjalankan berkas yang ditemukan.\n

## API kapasitas RILEMANAJER (read-only)
Host lokal sekarang menyediakan:
- `GET /api/v1/storage/capacity`: total, bebas, dan terpakai pada volume fisik yang sama dengan RILEMANAJER.
- `GET /api/v1/storage/namespaces`: pemakaian byte, jumlah objek, dan batas kuota logis per namespace.
- `GET /api/v1/storage/objects?namespace=galeri&limit=50`: metadata objek tersimpan (maksimal 100 item per permintaan).

Host menyelaraskan `REIC_STORAGE_ROOT` ke `RILEMANAJER_STORAGE_ROOT` bila variabel khusus RILEMANAJER belum ditetapkan. Atur satu akar data yang sama agar File Manager, host, dan mesin penyimpanan tidak melihat direktori berbeda.

**Keamanan saat ini:** endpoint kapasitas dan daftar namespace bersifat GET read-only dan belum memiliki autentikasi pengguna. Host tetap bind ke `127.0.0.1`; jangan mempublikasikan port atau endpoint ini melalui proxy publik tanpa lapisan autentikasi dan kontrol akses. Endpoint upload/hapus belum dibuat. Data kapasitas hanya tersedia bila host dijalankan pada mesin yang benar-benar memasang volume penyimpanan.
