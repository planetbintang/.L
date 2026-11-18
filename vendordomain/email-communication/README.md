# Email & Communication 176–200

Bagian ini sudah terhubung ke katalog 500 fitur VendorDomain dan dashboard utama. Dashboard menampilkan grup **Email & Communication**; setiap fitur 176–200 membuka workspace yang sama dengan parameter modulnya. Tautan langsung: `/vendordomain/email-communication/`.

## Struktur fisik

- 25 workspace modul, ID 176–200.
- 10 file fisik per modul (250 total).
- Setiap modul memiliki 2 REIC, 2 REICSS, 2 REICJS, 2 REICDB, dan 2 REICG.
- UI bersama: `index.html`, `email.css`, `email.js`; definisi menu: `registry.json`.
- Semua file modul dimuat oleh workspace; controller dan adapter menggunakan API backend, bukan data contoh.

## API tenant dan penyimpanan

Base URL frontend harus berakhir dengan `/api/hosting`. Endpoint:
- `GET/POST /email/{176..200}`
- `PUT/DELETE /email/{176..200}/{uuid}`

Backend memakai bearer session portal yang sama, tenant isolation PostgreSQL, pemeriksaan role untuk perubahan, audit trail, dan pencerminan record REIC ke File Manager. Jalankan migration `backend/migrations/007_email_communication_176_200.sql` setelah migration 001–006.

## Batas operasi produksi

CRUD metadata workspace dapat digunakan setelah backend, database, migration, akun, dan sesi aktif. CRUD tersebut **bukan** layanan pengiriman email. Mailbox provisioning, SMTP delivery, IMAP/POP3, Webmail, migrasi pesan, filtering spam, dan deliverability memerlukan provider adapter server-side yang sah, domain verification, secret manager, abuse controls, bounce/complaint handling, dan pengujian operasional. Jangan menyimpan password, token, SMTP credentials, private key, atau secret di metadata maupun browser.

IANA mengoordinasikan identifier global dan DNS root, APNIC menangani registri IP/ASN regional, sedangkan PANDI mengelola registry domain `.id`. Ketiganya bukan penyedia mailbox atau SMTP. Penggunaan email pada domain memerlukan kontrol DNS domain dan provider email yang dikonfigurasi.

## Validasi

Dari `vendordomain/backend`, jalankan:

```sh
npm run verify:email
```

Pemeriksaan memvalidasi 25 ID, 250 file fisik, dua file untuk masing-masing format, tautan 25 fitur di registry dashboard, route API tenant, dan migration PostgreSQL. Status produksi provider tetap harus diverifikasi di lingkungan deployment.
