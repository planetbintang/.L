# VendorDomain 5,000-file source generator

The canonical source is `features/index.json` (500 feature records). The generator creates 10 feature-specific artifacts per record: two each of `.reic`, `.reicss`, `.reicjs`, `.reicdb`, and `.reicg`.

Run from the repository root:

```sh
node vendordomain/tools/generate-5000-modules.mjs --check
node vendordomain/tools/generate-5000-modules.mjs --write
```

Output: `vendordomain/generated/NNN-feature-slug/`. Use `--force` only after reviewing existing generated output.

The REIC files define menu and layout contracts; REICSS contains feature-specific styles and responsive/accessibility states; REICJS contains controllers and authenticated API boundaries; REICDB contains tenant-scoped SQL templates; REICG contains manifests and workflow/test graphs. The shared runtime lives in `runtime/module-runtime.mjs`.

The generator does not pad files with blank lines or duplicated source to meet an arbitrary line count. Reusable logic belongs in the shared runtime. SQL templates must be reconciled with the deployed schema and reviewed migrations before production. Provider operations remain disabled until a verified server-side adapter, authorization, approval and audit are configured. Never put provider secrets in GitHub Pages browser code.
