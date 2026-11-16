# VendorDomain Dashboard REIC

Tahap 01: 25 menu dashboard, masing-masing memiliki 10 file fisik (250 file). Setiap folder menu menyimpan dua file REIC, dua REICSS, dua REICJS, dua REICDB, dan dua REICG. Kontrak bersama dipakai sebagai template runtime; identitas, fungsi, layout, dan path tiap menu tercatat di `registry.json`.

Buka `index.html` melalui GitHub Pages. Konfigurasikan URL backend HTTPS melalui tombol KONFIGURASI API. Dashboard menguji `/health`, lalu membaca statistik tenant dari `/api/account/overview` dan daftar anggota dari `/api/account/members` memakai bearer session. Data transaksi, pendapatan, trafik, SSL, dan resource hosting tetap menunggu endpoint/provider khusus. Frontend tidak menyimpan API key atau secret.

APNIC mengelola IP/ASN, IANA mengoordinasikan DNS root dan identifier global, dan PANDI merupakan registry .id. Registrasi/renewal domain memerlukan registrar partner dan akses API/EPP yang sah. Operasi tulis default-deny sampai otorisasi, idempotency, dan audit tersedia.

## Data member dan statistik akun

Dashboard memakai konfigurasi API dan sesi yang sama dengan portal (`vd-portal-api` pada localStorage dan `vd-account-session` pada sessionStorage). Setelah pengguna login melalui Portal, dashboard membaca `/api/account/overview` untuk jumlah domain, domain aktif, membership workspace, dan metadata File Manager. Statistik penjualan, pendapatan, trafik, SSL, hosting, dan resource server tetap tidak tersedia sampai endpoint sumber data masing-masing disediakan; tidak ada angka sintetis yang dipakai.


Lookup registri memakai IANA RDAP bootstrap untuk domain global, APNIC RDAP untuk IP/ASN, dan portal WHOIS resmi PANDI untuk `.id`. Lookup tidak sama dengan registrasi domain.
