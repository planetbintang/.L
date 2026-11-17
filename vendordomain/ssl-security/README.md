# SSL & Security · VendorDomain

Kelompok fitur 101–125 berisi 25 workspace SSL/TLS. Setiap menu memiliki 10 file fisik: dua REIC, dua REICSS, dua REICJS, dua REICDB, dan dua REICG.

Batas produksi: GitHub Pages adalah frontend statis. Private key hanya boleh dibuat dan disimpan pada backend/secret manager atau HSM. CSR, ACME, validasi domain, instalasi sertifikat, TLS probe, dan deployment memerlukan backend HTTPS, CA/ACME client, akses DNS/hosting, dan persetujuan tenant. Provider adapter tidak aktif secara default. APNIC mengelola IP/ASN, IANA mengoordinasikan root zone dan parameter protokol, sedangkan PANDI mengelola namespace .id; ketiganya bukan API tunggal penerbit SSL atau registrar.

101. SSL Center — Pusat sertifikat dan inventaris lintas domain. Layout: Dashboard inventaris dan status penerbit.
102. SSL Dashboard — Ringkasan risiko, masa berlaku, dan kesehatan sertifikat. Layout: Kartu metrik, tren masa berlaku, dan prioritas.
103. SSL Certificate — Pengelolaan metadata sertifikat dan rantai penerbit. Layout: Tabel domain, serial, issuer, dan status.
104. SSL Generator — Pembuatan CSR pada lingkungan server aman. Layout: Formulir CSR; private key hanya di server.
105. SSL Installation — Rencana instalasi sertifikat ke web server atau load balancer. Layout: Wizard pra-pemeriksaan, staging, verifikasi, rollback.
106. SSL Renewal — Jadwal perpanjangan sertifikat dan ACME renewal. Layout: Daftar jatuh tempo, pemilik, metode, jadwal.
107. SSL Validation — Validasi kontrol domain melalui DNS, HTTP, atau TLS-ALPN. Layout: Challenge, token, bukti, dan status.
108. SSL Verification — Pemeriksaan sertifikat yang disajikan hostname. Layout: Input hostname/port dan hasil inspeksi backend.
109. SSL Monitoring — Pemantauan masa berlaku, chain, dan endpoint TLS. Layout: Jadwal probe, histori, dan notifikasi.
110. SSL Expiration — Deteksi sertifikat kedaluwarsa dan ambang peringatan. Layout: Kalender jatuh tempo dan daftar prioritas.
111. Wildcard SSL — Pengelolaan cakupan wildcard dan challenge DNS-01. Layout: Domain induk, cakupan subdomain, DNS challenge.
112. Multi-Domain SSL — Pengelolaan SAN untuk beberapa nama domain. Layout: Daftar SAN, validasi kepemilikan, batas CA.
113. Organization SSL — Metadata organisasi untuk validasi sertifikat OV. Layout: Identitas badan usaha, kontak, dokumen.
114. Domain Validation — Alur validasi domain untuk penerbitan sertifikat DV. Layout: Metode challenge, bukti kontrol, hasil.
115. Extended Validation — Checklist pemeriksaan identitas EV oleh CA. Layout: Dokumen organisasi, verifikasi CA, status review.
116. HTTPS Redirect — Penyusunan aturan redirect HTTP ke HTTPS. Layout: Aturan host/path, pengecualian, pemeriksaan loop.
117. TLS Configuration — Kebijakan versi protokol dan cipher suite TLS. Layout: TLS minimum, cipher policy, ALPN.
118. Security Headers — Penyusunan header keamanan HTTP. Layout: HSTS, CSP, X-Content-Type-Options, Referrer-Policy.
119. Certificate Authority — Daftar CA dan kebijakan kepercayaan penerbit. Layout: Nama CA, trust store, kebijakan, masa berlaku.
120. Certificate Chain — Inspeksi rantai leaf, intermediate, dan root. Layout: Urutan chain, issuer/subject, validasi trust.
121. Private Key — Referensi metadata kunci privat tanpa material rahasia. Layout: Key ID, secret manager, hak akses.
122. Public Key — Inventaris kunci publik dan fingerprint. Layout: Algoritma, ukuran, fingerprint SHA-256.
123. Encryption Center — Kebijakan enkripsi transport dan penyimpanan. Layout: Profil enkripsi, algoritma, pengecualian.
124. Security Audit — Checklist audit konfigurasi SSL/TLS dan keamanan web. Layout: Kontrol, bukti, temuan, severity, remediasi.
125. Security Logs — Riwayat event keamanan terkait sertifikat dan TLS. Layout: Waktu, aktor, event, resource, hasil.
