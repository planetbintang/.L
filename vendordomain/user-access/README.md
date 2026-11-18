# User & Access Management 326–350

25 menu dan 250 file fisik. Setiap menu memiliki 10 file: dua REIC, dua REICSS, dua REICJS, dua REICDB, dan dua REICG.

## API akun yang digunakan
- Sesi: `sessionStorage` key `vd-account-session`; backend URL: `localStorage` key `vd-portal-api`.
- `GET /api/auth/me`; `GET/PUT /api/account/profile`; `GET /api/account/members`; `PUT /api/account/members/:id/role`; `POST /api/account/password`.
- Otorisasi dan isolasi tenant wajib ditegakkan backend. GitHub Pages hanya frontend.

## Provider-gated
Verifikasi email, grup, staf/pelanggan/reseller/mitra/enterprise, inventaris sesi, riwayat login, MFA, recovery, dan access logs memerlukan endpoint khusus. Tidak ada data contoh atau status palsu.