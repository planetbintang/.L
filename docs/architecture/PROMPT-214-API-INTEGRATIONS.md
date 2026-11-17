# Prompt 214 — API dan integrasi eksternal AIREBER

Status: **penguatan validasi request diterapkan; rate limiting dan integrasi eksternal terkelola masih menjadi pekerjaan backend berikutnya**.

## Inventaris API yang diperiksa

Route utama: `aireber/src/routes/api.account.ts`.

- `GET /api/account?action=health`: status layanan tanpa autentikasi; hanya untuk pemeriksaan ketersediaan dasar.
- `GET /api/account?action=me|files|settings|audit|usage|members`: memerlukan bearer session yang aktif.
- `POST /api/account`: aksi login, register, logout, update-profile, update-settings, save-file, update-member, dan delete-file.
- CORS membatasi origin ke same-origin atau daftar `REIC_ALLOWED_ORIGINS`; default yang terlihat adalah GitHub Pages PlanetBintang.
- Session token disimpan sebagai hash SHA-256 di database; token mentah dikembalikan untuk autentikasi bearer dan cookie HttpOnly juga disetel.
- Password di-hash menggunakan PBKDF2-HMAC-SHA512 dengan 210.000 iterasi.

## Perubahan Prompt 214

1. Membatasi body POST sampai 6 MiB, termasuk pemeriksaan Content-Length dan ukuran aktual setelah body dibaca.
2. Menolak JSON invalid, null, array, dan body yang bukan objek.
3. Menolak password login yang lebih dari 128 karakter sebelum PBKDF2 dijalankan.
4. Memvalidasi pengaturan akun dengan allowlist properti: `theme`, `saveChatHistory`, dan `emailNotice`.
5. Memvalidasi tipe boolean dan nilai tema yang didukung.
6. Membatasi payload pengaturan sampai 16 KiB.
7. Mempertahankan batas file 5 MiB, validasi path, ownership file, dan pemeriksaan izin anggota yang sudah ada.

## Kontrak integrasi

- Semua klien harus memakai HTTPS dan bearer token hanya dikirim melalui header Authorization.
- Jangan menaruh token di URL, log, analitik, atau pesan error.
- Integrasi eksternal harus menggunakan endpoint server-side yang terdaftar; jangan mengirim kredensial provider ke browser.
- Validasi response provider sebelum data diteruskan ke klien.
- Timeout, retry terbatas dengan exponential backoff dan jitter, serta idempotency key diperlukan untuk operasi yang dapat mengubah data.
- Pisahkan error internal provider dari pesan aman yang dikirim ke pengguna.
- Gunakan allowlist host dan skema URL untuk callback/webhook; verifikasi signature dan timestamp webhook.
- Simpan secret pada environment server Netlify; jangan menulis secret ke repositori atau file publik.

## Temuan yang belum ditutup

- **Rate limiting belum ditemukan** untuk login, register, dan endpoint API. Perlu implementasi shared/atomic berbasis database atau layanan edge, bukan Map in-memory pada serverless.
- Endpoint login gagal mencatat audit, tetapi audit trail bukan pengganti proteksi brute force.
- Belum ada endpoint integrasi provider eksternal yang terverifikasi pada route ini; inventaris ini tidak mengklaim integrasi AI provider atau webhook sudah aktif.
- Cookie HttpOnly disetel pada login/register, tetapi autentikasi route saat ini membaca bearer header. Jangan menganggap cookie saja cukup untuk autentikasi sampai alur cookie diuji dan disatukan.
- Belum terlihat kebijakan rotasi/revokasi massal session, deteksi reuse token, atau job pembersihan session kedaluwarsa.
- Belum terlihat batas frekuensi global/akun, timeout provider, circuit breaker, dan idempotency store untuk panggilan eksternal.
- `GET health` hanya menunjukkan route merespons; bukan bukti database, migrasi, dan integrasi pihak ketiga sehat.
- CORS bukan pengganti autentikasi, otorisasi, atau CSRF defense.

## Uji penerimaan yang wajib sebelum produksi

- [ ] POST body lebih besar dari 6 MiB ditolak dengan 413, termasuk ketika Content-Length tidak tersedia.
- [ ] JSON invalid, array, dan null ditolak dengan 400.
- [ ] Password login di atas 128 karakter ditolak sebelum proses hash.
- [ ] Settings menolak properti asing, tema tidak dikenal, dan tipe non-boolean.
- [ ] Settings valid tetap tersimpan dan dapat dibaca kembali.
- [ ] File valid sampai 5 MiB tetap dapat disimpan; ukuran lebih besar ditolak.
- [ ] CORS preflight dan request aktual diuji untuk origin same-origin, allowlist, dan origin asing.
- [ ] Role member tidak dapat menjalankan aksi admin.
- [ ] Session bearer invalid, revoked, dan expired ditolak.
- [ ] Rate limit lintas instance diuji setelah backend rate limiter tersedia.
- [ ] Provider timeout, 429, 5xx, signature webhook invalid, dan duplicate idempotency key diuji.
- [ ] Log tidak memuat password, bearer token, cookie, atau secret.
- [ ] Build dan pengujian staging dijalankan pada runtime Netlify.

## Batas rilis

Perubahan kode berada pada branch kerja `docs/prompt-201-220-current-io`. Tidak ada secret, konfigurasi provider, database produksi, branch `io`, atau deployment yang diubah. Rate limiting belum diterapkan; jangan menyatakan API sudah terlindungi dari brute force sampai proteksi shared/atomic dan pengujian tersedia.
