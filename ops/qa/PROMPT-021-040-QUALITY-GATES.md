# QUALITY GATES DAN GERBANG RILIS

Status: sistem tata kelola dan rancangan penguatan. Belum menyatakan kontrol runtime telah aktif.

1. G0 Scope: requirement, pemilik, dependensi, risiko, dan acceptance criteria telah disetujui.
2. G1 Source: perubahan memiliki diff yang terbatas, tidak menyertakan secret, dan tidak menghapus data tanpa rencana.
3. G2 Static: lint, format, typecheck, validasi konfigurasi, dan pemeriksaan tautan lulus sesuai stack proyek.
4. G3 Build: build produksi selesai pada commit kandidat yang sama dan artefak tercatat.
5. G4 Unit: fungsi validasi, state, pemetaan data, dan aturan izin memiliki unit test yang relevan.
6. G5 Integration: kontrak API, database, storage, autentikasi, dan antrean diuji pada lingkungan terisolasi.
7. G6 Security: secret scanning, dependency audit, access-control tests, input validation, dan threat review lulus.
8. G7 UX: desktop, tablet, mobile, keyboard, screen reader, empty, loading, error, dan reduced-motion diperiksa.
9. G8 Performance: baseline dan hasil sesudah perubahan dicatat untuk halaman serta alur kritis.
10. G9 Data: migrasi diuji pada salinan data; backup, rekonsiliasi, rollback, dan persetujuan tersedia.
11. G10 Staging: smoke test end-to-end dan observabilitas lulus pada staging.
12. G11 Production: deployment diverifikasi terhadap HEAD SHA yang tepat, bukan workflow lama atau commit lain.
13. G12 Post-release: health, error rate, alur kritis, dan feedback dipantau selama periode observasi yang ditetapkan.
14. Setiap gate memiliki hasil pass, fail, atau not-applicable dengan alasan dan bukti; status kosong tidak dianggap pass.
15. Rilis diblokir jika gate keamanan, integritas data, autentikasi, atau alur utama gagal; pengecualian memerlukan persetujuan tercatat.
