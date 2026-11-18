# VendorDomain — Server & Infrastructure 301–325

Infrastructure Center menyatukan 25 workspace pada `index.html`. Setiap modul memiliki 10 file fisik: dua REIC, dua REICSS, dua REICJS, dua REICDB, dan dua REICG (250 file).

## Workspace
- Dashboard: `../dashboard/index.html`
- Infrastructure Center: `./index.html`
- Registry: `./registry.json`
- Modul: `./modules/301-infrastructure-center/` sampai `./modules/325-infrastructure-automation/`

## Data dan akses
Workspace browser mendukung pencatatan inventaris lokal per menu. Gunakan akun VendorDomain dan backend tenant yang sudah dikonfigurasi untuk penyimpanan persisten; file statis ini tidak melewati autentikasi server dan tidak boleh dianggap sebagai kontrol server langsung. Viewer hanya baca; operasi provider harus dilakukan melalui backend dengan role check, approval Owner, audit, idempotency, dan secret server-side.

## Registry eksternal
- IANA: root zone dan RDAP bootstrap untuk domain/TLD.
- APNIC: registri alamat IP dan ASN Asia Pasifik melalui RDAP.
- PANDI: otoritas namespace domain .id dan kebijakan ekosistem .id.

Ketiganya memiliki kewenangan berbeda. APNIC bukan registrar domain. IANA bukan API pendaftaran universal. Pendaftaran .id dilakukan melalui registrar yang berwenang di ekosistem PANDI. Tautan referensi publik pada dashboard bukan bukti koneksi API atau status produksi.

## Production gate
Provisioning, deployment, restart, backup/restore, firewall, Kubernetes, cloud billing, DNS, dan operasi provider dinyatakan menunggu adapter backend sampai endpoint aman, otorisasi tenant, approval, audit, secrets management, pengujian integrasi, dan prosedur recovery telah diverifikasi.
