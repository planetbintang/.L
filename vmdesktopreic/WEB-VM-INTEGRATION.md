# VMDESKTOPREIC: Web, Pages, dan container x86_64

## Target yang tersedia

- GitHub Pages: <https://planetbintang.github.io/.L/vmdesktopreic/>
- Repository source: <https://github.com/planetbintang/.L/tree/io/vmdesktopreic>
- Container lokal: `http://127.0.0.1:8788/`
- Health check container: `http://127.0.0.1:8788/healthz`
- Target container: `linux/amd64` atau `x86_64`

## Integrasi path lokal

Kontrak lokal mengacu pada dua lokasi host berikut:

```text
/planetbintang/.L/
/planetbintang/.L/:/hKAh5FGQG7INsb3RvfG74W/
```

Path tersebut dipakai sebagai sumber/ruang kerja host. Path tidak diekspos ke browser dan tidak ditanamkan sebagai filesystem GitHub Pages.

## Batasan VM

GitHub Pages hanya menyajikan file statis melalui browser. Ia tidak dapat menjalankan kernel, BIOS/UEFI bootloader, VM, Docker daemon, Nginx server-side, atau PostgreSQL. Karena itu VMDESKTOPREIC dapat berjalan sebagai desktop web statis di Pages, sementara runtime x86_64 berjalan pada container/VM terpisah.

Container menggunakan kernel host. `filesystem-bootloader.json` mendokumentasikan startup contract container, bukan bootloader OS. Untuk boot penuh gunakan ISO Ubuntu PlanetBintang yang terpisah atau hypervisor/Cloud Computer.

Jangan menaruh GitHub PAT, Cloudflare token, password PostgreSQL, atau kredensial backend dalam file statis maupun `localStorage`. Backend privat harus memakai server-side secret binding dan HTTPS API.
