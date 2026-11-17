# RILEMANAJER

RILEMANAJER is the shared persistent-storage foundation for PlanetBintang. FileManajer and File Manager remain compatibility labels and aliases during migration.

## Ownership

- RILEMANAJER owns object storage, namespace isolation, metadata indexing and storage lifecycle.
- SNAPS is the capacity and resource-management authority. It supplies configured logical quotas and reports the actual mounted volume capacity at deployment/runtime.
- REIC requests storage through this interface; it does not create competing storage roots.
- PlanetBintang services and the PPPPPP, BBBBBB and RRPPBB namespaces use the same storage engine while retaining separate namespace boundaries.

## Storage layout

The default data root is `/srv/planetbintang/rilemanajer/data`, configurable with `RILEMANAJER_STORAGE_ROOT`. It must be a persistent mounted volume outside the public web root and outside the Git repository.

Namespaces: `planetbintang/`, `reic/`, `snaps/`, `pppppp/`, `bbbbbb/`, `rrppbb/`, `galeri/`, `applications/`, `documents/`, `configuration/`, and `archives/`. Metadata indexes are stored under `.index/<namespace>/`.

## Capacity

Set optional per-namespace byte quotas with `RILEMANAJER_QUOTA_<NAMESPACE>`, for example `RILEMANAJER_QUOTA_REIC`. The engine rejects writes that exceed configured logical quotas and exposes usage/remaining capacity. Without a configured quota, the physical filesystem is the limit. Never report a logical quota as provisioned physical storage.

## API

`core/storage-engine.mjs` exports `putObject`, `putObjectStream`, `getObject`, `createObjectReadStream`, `deleteObject`, `listObjects`, `inspectCapacity`, and `listNamespaces`. Consumers must use these APIs rather than writing into another module's storage directory. Streaming uploads are written to a private temporary file, checked against byte limits/expected size and an optional header validator, then committed without replacing an existing key; the checksum index is persisted atomically. `createObjectReadStream` provides bounded-memory reads. The GALERI backend adapter is in `integrations/galeri-storage-adapter.mjs`; the HTTP backend also uses the shared engine directly for its `media/` and `data/` keys in the `galeri` namespace.

## Deployment requirements

1. Provision and mount a persistent volume at the configured root.
2. Give the service account least-privilege read/write access to that root.
3. Configure quotas from SNAPS after measuring actual volume capacity.
4. Back up data and metadata indexes together; test restore before production.
5. Keep binary/user assets out of Git; commit schemas, source code and migration metadata only.

This repository commit adds the storage contract and filesystem adapter. It does not provision server disk, object storage, or production credentials.
