# PlanetBintang REIC Desktop — x86_64 container

This directory adds a reproducible `linux/amd64` container runtime for the existing static VMDESKTOPREIC tree.

## Run

From the `vmdesktopreic` directory:

```bash
docker compose -f container/desktop-x86_64/compose.yaml up --build
```

Open `http://127.0.0.1:8788/` and check `http://127.0.0.1:8788/healthz`.

## Runtime boundary

This is a web desktop container, not a virtual machine. A container has no BIOS/UEFI bootloader and does not boot a separate PlanetBintang filesystem kernel. `filesystem-bootloader.json` records the container startup contract and filesystem layout. A true bootable VM or ISO remains a separate artifact.

The image is read-only at runtime and does not include GitHub tokens, Cloudflare credentials, PostgreSQL passwords, or other secrets.
