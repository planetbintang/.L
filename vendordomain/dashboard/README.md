# VendorDomain Dashboard REIC

Tahap 01: 25 menu dashboard, masing-masing memiliki 10 file fisik (250 file). Setiap folder menu menyimpan dua file REIC, dua REICSS, dua REICJS, dua REICDB, dan dua REICG. Kontrak bersama dipakai sebagai template runtime; identitas, fungsi, layout, dan path tiap menu tercatat di `registry.json`.

Buka `index.html` melalui GitHub Pages. Konfigurasikan URL backend HTTPS melalui tombol KONFIGURASI API. Dashboard hanya menguji `/health`; metrik bisnis tetap kosong sampai endpoint tenant-scoped menyediakan data nyata. Frontend tidak menyimpan API key atau secret.

APNIC mengelola IP/ASN, IANA mengoordinasikan DNS root dan identifier global, dan PANDI merupakan registry .id. Registrasi/renewal domain memerlukan registrar partner dan akses API/EPP yang sah. Operasi tulis default-deny sampai otorisasi, idempotency, dan audit tersedia.