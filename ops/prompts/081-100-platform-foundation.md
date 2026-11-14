# PlanetBintang — Paket Prompt 081–100

> Paket lanjutan berisi 20 prompt, masing-masing 15 butir. Ini adalah spesifikasi kerja dan acceptance criteria; dokumen ini tidak mengklaim fitur produksi aktif. Implementasi harus mempertahankan data dan fitur yang ada, dikerjakan pada branch pengembangan, lalu ditinjau sebelum merge ke `io`.

## PROMPT 081 — Standarisasi API dan Kontrak Layanan

**Fokus:** inventaris endpoint,  versi kontrak,  skema request,  skema response,  validasi input,  kode kesalahan,  pagination,  filter dan sort,  idempotency,  timeout,  rate limit,  autentikasi server-side,  otorisasi per resource,  dokumentasi OpenAPI,  contract tests.

1. Inventaris endpoint: Tujuan dan batas ruang lingkup ditetapkan; perubahan di luar topik tidak dilakukan.
2.  versi kontrak: Komponen yang sudah ada diaudit sebelum membuat implementasi baru.
3.  skema request: Kontrak data dan antarmuka ditulis agar dapat diuji secara otomatis.
4.  skema response: Validasi input dilakukan pada batas kepercayaan, bukan hanya di antarmuka.
5.  validasi input: Kesalahan memiliki kode stabil dan pesan aman tanpa membocorkan rahasia.
6.  kode kesalahan: Operasi sensitif memerlukan autentikasi dan otorisasi server-side.
7.  pagination: Perubahan data penting menghasilkan jejak audit yang dapat ditelusuri.
8.  filter dan sort: Perilaku gagal, timeout, retry, dan pemulihan ditentukan secara eksplisit.
9.  idempotency: Kompatibilitas dengan REICDB dan skema berversi diperiksa.
10.  timeout: Antarmuka tetap responsif dan dapat diakses melalui keyboard.
11.  rate limit: Data pribadi dan kredensial tidak dimasukkan ke log atau bundle publik.
12.  autentikasi server-side: Pengujian unit, integrasi, atau kontrak disiapkan sesuai jenis perubahan.
13.  otorisasi per resource: Dokumentasi operasi dan prosedur rollback disertakan.
14.  dokumentasi OpenAPI: GitHub Pages diperlakukan sebagai hosting statis; rahasia dan operasi tepercaya tetap di backend.
15.  contract tests: Kriteria penerimaan, bukti validasi, risiko tersisa, dan status produksi dicatat.

**Kriteria selesai:** seluruh 15 butir diverifikasi, bukti uji dicatat, tidak ada perubahan destruktif tanpa persetujuan, dan status rilis dinyatakan apa adanya.

## PROMPT 082 — Pipeline Media Galeri

**Fokus:** allowlist MIME,  signature berkas,  batas ukuran,  normalisasi nama,  metadata wajib,  alt text,  dimensi gambar,  thumbnail,  checksum SHA-256,  deduplikasi,  status draft/review/published,  penyimpanan objek,  URL bertanda tangan,  penghapusan terkontrol,  audit pipeline.

1. Allowlist MIME: Tujuan dan batas ruang lingkup ditetapkan; perubahan di luar topik tidak dilakukan.
2.  signature berkas: Komponen yang sudah ada diaudit sebelum membuat implementasi baru.
3.  batas ukuran: Kontrak data dan antarmuka ditulis agar dapat diuji secara otomatis.
4.  normalisasi nama: Validasi input dilakukan pada batas kepercayaan, bukan hanya di antarmuka.
5.  metadata wajib: Kesalahan memiliki kode stabil dan pesan aman tanpa membocorkan rahasia.
6.  alt text: Operasi sensitif memerlukan autentikasi dan otorisasi server-side.
7.  dimensi gambar: Perubahan data penting menghasilkan jejak audit yang dapat ditelusuri.
8.  thumbnail: Perilaku gagal, timeout, retry, dan pemulihan ditentukan secara eksplisit.
9.  checksum SHA-256: Kompatibilitas dengan REICDB dan skema berversi diperiksa.
10.  deduplikasi: Antarmuka tetap responsif dan dapat diakses melalui keyboard.
11.  status draft/review/published: Data pribadi dan kredensial tidak dimasukkan ke log atau bundle publik.
12.  penyimpanan objek: Pengujian unit, integrasi, atau kontrak disiapkan sesuai jenis perubahan.
13.  URL bertanda tangan: Dokumentasi operasi dan prosedur rollback disertakan.
14.  penghapusan terkontrol: GitHub Pages diperlakukan sebagai hosting statis; rahasia dan operasi tepercaya tetap di backend.
15.  audit pipeline: Kriteria penerimaan, bukti validasi, risiko tersisa, dan status produksi dicatat.

**Kriteria selesai:** seluruh 15 butir diverifikasi, bukti uji dicatat, tidak ada perubahan destruktif tanpa persetujuan, dan status rilis dinyatakan apa adanya.

## PROMPT 083 — Workflow Admin dan Publikasi

**Fokus:** role matrix,  pemisahan tugas,  draft,  preview,  review,  approval,  publish,  unpublish,  soft delete,  restore,  validasi form,  audit aktor,  proteksi CSRF,  konfirmasi aksi destruktif,  log perubahan.

1. Role matrix: Tujuan dan batas ruang lingkup ditetapkan; perubahan di luar topik tidak dilakukan.
2.  pemisahan tugas: Komponen yang sudah ada diaudit sebelum membuat implementasi baru.
3.  draft: Kontrak data dan antarmuka ditulis agar dapat diuji secara otomatis.
4.  preview: Validasi input dilakukan pada batas kepercayaan, bukan hanya di antarmuka.
5.  review: Kesalahan memiliki kode stabil dan pesan aman tanpa membocorkan rahasia.
6.  approval: Operasi sensitif memerlukan autentikasi dan otorisasi server-side.
7.  publish: Perubahan data penting menghasilkan jejak audit yang dapat ditelusuri.
8.  unpublish: Perilaku gagal, timeout, retry, dan pemulihan ditentukan secara eksplisit.
9.  soft delete: Kompatibilitas dengan REICDB dan skema berversi diperiksa.
10.  restore: Antarmuka tetap responsif dan dapat diakses melalui keyboard.
11.  validasi form: Data pribadi dan kredensial tidak dimasukkan ke log atau bundle publik.
12.  audit aktor: Pengujian unit, integrasi, atau kontrak disiapkan sesuai jenis perubahan.
13.  proteksi CSRF: Dokumentasi operasi dan prosedur rollback disertakan.
14.  konfirmasi aksi destruktif: GitHub Pages diperlakukan sebagai hosting statis; rahasia dan operasi tepercaya tetap di backend.
15.  log perubahan: Kriteria penerimaan, bukti validasi, risiko tersisa, dan status produksi dicatat.

**Kriteria selesai:** seluruh 15 butir diverifikasi, bukti uji dicatat, tidak ada perubahan destruktif tanpa persetujuan, dan status rilis dinyatakan apa adanya.

## PROMPT 084 — Aksesibilitas dan UX Responsif

**Fokus:** struktur heading,  landmark,  label form,  navigasi keyboard,  fokus terlihat,  kontras,  target sentuh,  teks alternatif,  pesan error,  status loading,  reduced motion,  zoom 200%,  breakpoint,  uji screen reader,  checklist WCAG.

1. Struktur heading: Tujuan dan batas ruang lingkup ditetapkan; perubahan di luar topik tidak dilakukan.
2.  landmark: Komponen yang sudah ada diaudit sebelum membuat implementasi baru.
3.  label form: Kontrak data dan antarmuka ditulis agar dapat diuji secara otomatis.
4.  navigasi keyboard: Validasi input dilakukan pada batas kepercayaan, bukan hanya di antarmuka.
5.  fokus terlihat: Kesalahan memiliki kode stabil dan pesan aman tanpa membocorkan rahasia.
6.  kontras: Operasi sensitif memerlukan autentikasi dan otorisasi server-side.
7.  target sentuh: Perubahan data penting menghasilkan jejak audit yang dapat ditelusuri.
8.  teks alternatif: Perilaku gagal, timeout, retry, dan pemulihan ditentukan secara eksplisit.
9.  pesan error: Kompatibilitas dengan REICDB dan skema berversi diperiksa.
10.  status loading: Antarmuka tetap responsif dan dapat diakses melalui keyboard.
11.  reduced motion: Data pribadi dan kredensial tidak dimasukkan ke log atau bundle publik.
12.  zoom 200%: Pengujian unit, integrasi, atau kontrak disiapkan sesuai jenis perubahan.
13.  breakpoint: Dokumentasi operasi dan prosedur rollback disertakan.
14.  uji screen reader: GitHub Pages diperlakukan sebagai hosting statis; rahasia dan operasi tepercaya tetap di backend.
15.  checklist WCAG: Kriteria penerimaan, bukti validasi, risiko tersisa, dan status produksi dicatat.

**Kriteria selesai:** seluruh 15 butir diverifikasi, bukti uji dicatat, tidak ada perubahan destruktif tanpa persetujuan, dan status rilis dinyatakan apa adanya.

## PROMPT 085 — Kinerja dan Optimasi Aset

**Fokus:** budget JavaScript,  CSS terukur,  code splitting,  lazy loading,  responsive images,  font loading,  cache headers,  kompresi,  preconnect selektif,  minimisasi layout shift,  Core Web Vitals,  paginasi daftar,  virtualisasi bila perlu,  profiling,  regression budget.

1. Budget JavaScript: Tujuan dan batas ruang lingkup ditetapkan; perubahan di luar topik tidak dilakukan.
2.  CSS terukur: Komponen yang sudah ada diaudit sebelum membuat implementasi baru.
3.  code splitting: Kontrak data dan antarmuka ditulis agar dapat diuji secara otomatis.
4.  lazy loading: Validasi input dilakukan pada batas kepercayaan, bukan hanya di antarmuka.
5.  responsive images: Kesalahan memiliki kode stabil dan pesan aman tanpa membocorkan rahasia.
6.  font loading: Operasi sensitif memerlukan autentikasi dan otorisasi server-side.
7.  cache headers: Perubahan data penting menghasilkan jejak audit yang dapat ditelusuri.
8.  kompresi: Perilaku gagal, timeout, retry, dan pemulihan ditentukan secara eksplisit.
9.  preconnect selektif: Kompatibilitas dengan REICDB dan skema berversi diperiksa.
10.  minimisasi layout shift: Antarmuka tetap responsif dan dapat diakses melalui keyboard.
11.  Core Web Vitals: Data pribadi dan kredensial tidak dimasukkan ke log atau bundle publik.
12.  paginasi daftar: Pengujian unit, integrasi, atau kontrak disiapkan sesuai jenis perubahan.
13.  virtualisasi bila perlu: Dokumentasi operasi dan prosedur rollback disertakan.
14.  profiling: GitHub Pages diperlakukan sebagai hosting statis; rahasia dan operasi tepercaya tetap di backend.
15.  regression budget: Kriteria penerimaan, bukti validasi, risiko tersisa, dan status produksi dicatat.

**Kriteria selesai:** seluruh 15 butir diverifikasi, bukti uji dicatat, tidak ada perubahan destruktif tanpa persetujuan, dan status rilis dinyatakan apa adanya.

## PROMPT 086 — Keamanan Aplikasi dan Sesi

**Fokus:** threat model,  trust boundary,  password hashing server-side,  cookie HttpOnly,  Secure,  SameSite,  CSRF token,  session rotation,  expiry,  rate limiting,  brute-force protection,  secret management,  CSP,  dependency audit,  incident response.

1. Threat model: Tujuan dan batas ruang lingkup ditetapkan; perubahan di luar topik tidak dilakukan.
2.  trust boundary: Komponen yang sudah ada diaudit sebelum membuat implementasi baru.
3.  password hashing server-side: Kontrak data dan antarmuka ditulis agar dapat diuji secara otomatis.
4.  cookie HttpOnly: Validasi input dilakukan pada batas kepercayaan, bukan hanya di antarmuka.
5.  Secure: Kesalahan memiliki kode stabil dan pesan aman tanpa membocorkan rahasia.
6.  SameSite: Operasi sensitif memerlukan autentikasi dan otorisasi server-side.
7.  CSRF token: Perubahan data penting menghasilkan jejak audit yang dapat ditelusuri.
8.  session rotation: Perilaku gagal, timeout, retry, dan pemulihan ditentukan secara eksplisit.
9.  expiry: Kompatibilitas dengan REICDB dan skema berversi diperiksa.
10.  rate limiting: Antarmuka tetap responsif dan dapat diakses melalui keyboard.
11.  brute-force protection: Data pribadi dan kredensial tidak dimasukkan ke log atau bundle publik.
12.  secret management: Pengujian unit, integrasi, atau kontrak disiapkan sesuai jenis perubahan.
13.  CSP: Dokumentasi operasi dan prosedur rollback disertakan.
14.  dependency audit: GitHub Pages diperlakukan sebagai hosting statis; rahasia dan operasi tepercaya tetap di backend.
15.  incident response: Kriteria penerimaan, bukti validasi, risiko tersisa, dan status produksi dicatat.

**Kriteria selesai:** seluruh 15 butir diverifikasi, bukti uji dicatat, tidak ada perubahan destruktif tanpa persetujuan, dan status rilis dinyatakan apa adanya.

## PROMPT 087 — REICDB Adapter dan Konsistensi Data

**Fokus:** adapter interface,  typed records,  schema version,  migrations,  transaction boundary,  optimistic concurrency,  unique constraints,  tenant isolation,  pagination cursor,  retry policy,  dead-letter handling,  backup compatibility,  integrity checks,  adapter conformance tests,  rollback plan.

1. Adapter interface: Tujuan dan batas ruang lingkup ditetapkan; perubahan di luar topik tidak dilakukan.
2.  typed records: Komponen yang sudah ada diaudit sebelum membuat implementasi baru.
3.  schema version: Kontrak data dan antarmuka ditulis agar dapat diuji secara otomatis.
4.  migrations: Validasi input dilakukan pada batas kepercayaan, bukan hanya di antarmuka.
5.  transaction boundary: Kesalahan memiliki kode stabil dan pesan aman tanpa membocorkan rahasia.
6.  optimistic concurrency: Operasi sensitif memerlukan autentikasi dan otorisasi server-side.
7.  unique constraints: Perubahan data penting menghasilkan jejak audit yang dapat ditelusuri.
8.  tenant isolation: Perilaku gagal, timeout, retry, dan pemulihan ditentukan secara eksplisit.
9.  pagination cursor: Kompatibilitas dengan REICDB dan skema berversi diperiksa.
10.  retry policy: Antarmuka tetap responsif dan dapat diakses melalui keyboard.
11.  dead-letter handling: Data pribadi dan kredensial tidak dimasukkan ke log atau bundle publik.
12.  backup compatibility: Pengujian unit, integrasi, atau kontrak disiapkan sesuai jenis perubahan.
13.  integrity checks: Dokumentasi operasi dan prosedur rollback disertakan.
14.  adapter conformance tests: GitHub Pages diperlakukan sebagai hosting statis; rahasia dan operasi tepercaya tetap di backend.
15.  rollback plan: Kriteria penerimaan, bukti validasi, risiko tersisa, dan status produksi dicatat.

**Kriteria selesai:** seluruh 15 butir diverifikasi, bukti uji dicatat, tidak ada perubahan destruktif tanpa persetujuan, dan status rilis dinyatakan apa adanya.

## PROMPT 088 — Pencarian dan Indeks Konten

**Fokus:** searchable fields,  normalization,  tokenization,  stemming policy,  filters,  sorting,  pagination,  permission filtering,  index lifecycle,  incremental updates,  stale-index detection,  empty state,  typo tolerance,  privacy boundaries,  relevance tests.

1. Searchable fields: Tujuan dan batas ruang lingkup ditetapkan; perubahan di luar topik tidak dilakukan.
2.  normalization: Komponen yang sudah ada diaudit sebelum membuat implementasi baru.
3.  tokenization: Kontrak data dan antarmuka ditulis agar dapat diuji secara otomatis.
4.  stemming policy: Validasi input dilakukan pada batas kepercayaan, bukan hanya di antarmuka.
5.  filters: Kesalahan memiliki kode stabil dan pesan aman tanpa membocorkan rahasia.
6.  sorting: Operasi sensitif memerlukan autentikasi dan otorisasi server-side.
7.  pagination: Perubahan data penting menghasilkan jejak audit yang dapat ditelusuri.
8.  permission filtering: Perilaku gagal, timeout, retry, dan pemulihan ditentukan secara eksplisit.
9.  index lifecycle: Kompatibilitas dengan REICDB dan skema berversi diperiksa.
10.  incremental updates: Antarmuka tetap responsif dan dapat diakses melalui keyboard.
11.  stale-index detection: Data pribadi dan kredensial tidak dimasukkan ke log atau bundle publik.
12.  empty state: Pengujian unit, integrasi, atau kontrak disiapkan sesuai jenis perubahan.
13.  typo tolerance: Dokumentasi operasi dan prosedur rollback disertakan.
14.  privacy boundaries: GitHub Pages diperlakukan sebagai hosting statis; rahasia dan operasi tepercaya tetap di backend.
15.  relevance tests: Kriteria penerimaan, bukti validasi, risiko tersisa, dan status produksi dicatat.

**Kriteria selesai:** seluruh 15 butir diverifikasi, bukti uji dicatat, tidak ada perubahan destruktif tanpa persetujuan, dan status rilis dinyatakan apa adanya.

## PROMPT 089 — Notifikasi dan Aktivitas

**Fokus:** event taxonomy,  event schema,  actor identity,  recipient rules,  in-app inbox,  read/unread,  preference settings,  deduplication,  delivery retry,  expiry,  deep links,  audit trail,  sensitive-data redaction,  retention,  delivery tests.

1. Event taxonomy: Tujuan dan batas ruang lingkup ditetapkan; perubahan di luar topik tidak dilakukan.
2.  event schema: Komponen yang sudah ada diaudit sebelum membuat implementasi baru.
3.  actor identity: Kontrak data dan antarmuka ditulis agar dapat diuji secara otomatis.
4.  recipient rules: Validasi input dilakukan pada batas kepercayaan, bukan hanya di antarmuka.
5.  in-app inbox: Kesalahan memiliki kode stabil dan pesan aman tanpa membocorkan rahasia.
6.  read/unread: Operasi sensitif memerlukan autentikasi dan otorisasi server-side.
7.  preference settings: Perubahan data penting menghasilkan jejak audit yang dapat ditelusuri.
8.  deduplication: Perilaku gagal, timeout, retry, dan pemulihan ditentukan secara eksplisit.
9.  delivery retry: Kompatibilitas dengan REICDB dan skema berversi diperiksa.
10.  expiry: Antarmuka tetap responsif dan dapat diakses melalui keyboard.
11.  deep links: Data pribadi dan kredensial tidak dimasukkan ke log atau bundle publik.
12.  audit trail: Pengujian unit, integrasi, atau kontrak disiapkan sesuai jenis perubahan.
13.  sensitive-data redaction: Dokumentasi operasi dan prosedur rollback disertakan.
14.  retention: GitHub Pages diperlakukan sebagai hosting statis; rahasia dan operasi tepercaya tetap di backend.
15.  delivery tests: Kriteria penerimaan, bukti validasi, risiko tersisa, dan status produksi dicatat.

**Kriteria selesai:** seluruh 15 butir diverifikasi, bukti uji dicatat, tidak ada perubahan destruktif tanpa persetujuan, dan status rilis dinyatakan apa adanya.

## PROMPT 090 — Penyimpanan Berkas dan File Manager

**Fokus:** canonical paths,  path traversal guard,  file metadata,  MIME verification,  size limits,  folder permissions,  pagination,  search,  rename semantics,  move semantics,  trash/restore,  checksum,  object storage adapter,  audit log,  recovery tests.

1. Canonical paths: Tujuan dan batas ruang lingkup ditetapkan; perubahan di luar topik tidak dilakukan.
2.  path traversal guard: Komponen yang sudah ada diaudit sebelum membuat implementasi baru.
3.  file metadata: Kontrak data dan antarmuka ditulis agar dapat diuji secara otomatis.
4.  MIME verification: Validasi input dilakukan pada batas kepercayaan, bukan hanya di antarmuka.
5.  size limits: Kesalahan memiliki kode stabil dan pesan aman tanpa membocorkan rahasia.
6.  folder permissions: Operasi sensitif memerlukan autentikasi dan otorisasi server-side.
7.  pagination: Perubahan data penting menghasilkan jejak audit yang dapat ditelusuri.
8.  search: Perilaku gagal, timeout, retry, dan pemulihan ditentukan secara eksplisit.
9.  rename semantics: Kompatibilitas dengan REICDB dan skema berversi diperiksa.
10.  move semantics: Antarmuka tetap responsif dan dapat diakses melalui keyboard.
11.  trash/restore: Data pribadi dan kredensial tidak dimasukkan ke log atau bundle publik.
12.  checksum: Pengujian unit, integrasi, atau kontrak disiapkan sesuai jenis perubahan.
13.  object storage adapter: Dokumentasi operasi dan prosedur rollback disertakan.
14.  audit log: GitHub Pages diperlakukan sebagai hosting statis; rahasia dan operasi tepercaya tetap di backend.
15.  recovery tests: Kriteria penerimaan, bukti validasi, risiko tersisa, dan status produksi dicatat.

**Kriteria selesai:** seluruh 15 butir diverifikasi, bukti uji dicatat, tidak ada perubahan destruktif tanpa persetujuan, dan status rilis dinyatakan apa adanya.

## PROMPT 091 — Observabilitas dan Health Checks

**Fokus:** structured logs,  correlation ID,  request metrics,  error taxonomy,  health endpoint,  readiness,  liveness,  dependency status,  latency percentiles,  alert thresholds,  redaction,  retention,  dashboard definitions,  runbooks,  synthetic checks.

1. Structured logs: Tujuan dan batas ruang lingkup ditetapkan; perubahan di luar topik tidak dilakukan.
2.  correlation ID: Komponen yang sudah ada diaudit sebelum membuat implementasi baru.
3.  request metrics: Kontrak data dan antarmuka ditulis agar dapat diuji secara otomatis.
4.  error taxonomy: Validasi input dilakukan pada batas kepercayaan, bukan hanya di antarmuka.
5.  health endpoint: Kesalahan memiliki kode stabil dan pesan aman tanpa membocorkan rahasia.
6.  readiness: Operasi sensitif memerlukan autentikasi dan otorisasi server-side.
7.  liveness: Perubahan data penting menghasilkan jejak audit yang dapat ditelusuri.
8.  dependency status: Perilaku gagal, timeout, retry, dan pemulihan ditentukan secara eksplisit.
9.  latency percentiles: Kompatibilitas dengan REICDB dan skema berversi diperiksa.
10.  alert thresholds: Antarmuka tetap responsif dan dapat diakses melalui keyboard.
11.  redaction: Data pribadi dan kredensial tidak dimasukkan ke log atau bundle publik.
12.  retention: Pengujian unit, integrasi, atau kontrak disiapkan sesuai jenis perubahan.
13.  dashboard definitions: Dokumentasi operasi dan prosedur rollback disertakan.
14.  runbooks: GitHub Pages diperlakukan sebagai hosting statis; rahasia dan operasi tepercaya tetap di backend.
15.  synthetic checks: Kriteria penerimaan, bukti validasi, risiko tersisa, dan status produksi dicatat.

**Kriteria selesai:** seluruh 15 butir diverifikasi, bukti uji dicatat, tidak ada perubahan destruktif tanpa persetujuan, dan status rilis dinyatakan apa adanya.

## PROMPT 092 — Backup dan Pemulihan Teruji

**Fokus:** backup scope,  schedule policy,  encryption,  immutable copy,  retention tiers,  manifest,  checksum,  database snapshot,  object inventory,  restore isolation,  RPO,  RTO,  restore drill,  evidence log,  recovery sign-off.

1. Backup scope: Tujuan dan batas ruang lingkup ditetapkan; perubahan di luar topik tidak dilakukan.
2.  schedule policy: Komponen yang sudah ada diaudit sebelum membuat implementasi baru.
3.  encryption: Kontrak data dan antarmuka ditulis agar dapat diuji secara otomatis.
4.  immutable copy: Validasi input dilakukan pada batas kepercayaan, bukan hanya di antarmuka.
5.  retention tiers: Kesalahan memiliki kode stabil dan pesan aman tanpa membocorkan rahasia.
6.  manifest: Operasi sensitif memerlukan autentikasi dan otorisasi server-side.
7.  checksum: Perubahan data penting menghasilkan jejak audit yang dapat ditelusuri.
8.  database snapshot: Perilaku gagal, timeout, retry, dan pemulihan ditentukan secara eksplisit.
9.  object inventory: Kompatibilitas dengan REICDB dan skema berversi diperiksa.
10.  restore isolation: Antarmuka tetap responsif dan dapat diakses melalui keyboard.
11.  RPO: Data pribadi dan kredensial tidak dimasukkan ke log atau bundle publik.
12.  RTO: Pengujian unit, integrasi, atau kontrak disiapkan sesuai jenis perubahan.
13.  restore drill: Dokumentasi operasi dan prosedur rollback disertakan.
14.  evidence log: GitHub Pages diperlakukan sebagai hosting statis; rahasia dan operasi tepercaya tetap di backend.
15.  recovery sign-off: Kriteria penerimaan, bukti validasi, risiko tersisa, dan status produksi dicatat.

**Kriteria selesai:** seluruh 15 butir diverifikasi, bukti uji dicatat, tidak ada perubahan destruktif tanpa persetujuan, dan status rilis dinyatakan apa adanya.

## PROMPT 093 — CI dan Quality Gates

**Fokus:** workflow inventory,  pinned actions,  least privilege,  lint,  typecheck,  unit tests,  schema validation,  accessibility checks,  link checks,  secret scanning,  dependency scanning,  artifact provenance,  branch protection,  failure summaries,  release gate.

1. Workflow inventory: Tujuan dan batas ruang lingkup ditetapkan; perubahan di luar topik tidak dilakukan.
2.  pinned actions: Komponen yang sudah ada diaudit sebelum membuat implementasi baru.
3.  least privilege: Kontrak data dan antarmuka ditulis agar dapat diuji secara otomatis.
4.  lint: Validasi input dilakukan pada batas kepercayaan, bukan hanya di antarmuka.
5.  typecheck: Kesalahan memiliki kode stabil dan pesan aman tanpa membocorkan rahasia.
6.  unit tests: Operasi sensitif memerlukan autentikasi dan otorisasi server-side.
7.  schema validation: Perubahan data penting menghasilkan jejak audit yang dapat ditelusuri.
8.  accessibility checks: Perilaku gagal, timeout, retry, dan pemulihan ditentukan secara eksplisit.
9.  link checks: Kompatibilitas dengan REICDB dan skema berversi diperiksa.
10.  secret scanning: Antarmuka tetap responsif dan dapat diakses melalui keyboard.
11.  dependency scanning: Data pribadi dan kredensial tidak dimasukkan ke log atau bundle publik.
12.  artifact provenance: Pengujian unit, integrasi, atau kontrak disiapkan sesuai jenis perubahan.
13.  branch protection: Dokumentasi operasi dan prosedur rollback disertakan.
14.  failure summaries: GitHub Pages diperlakukan sebagai hosting statis; rahasia dan operasi tepercaya tetap di backend.
15.  release gate: Kriteria penerimaan, bukti validasi, risiko tersisa, dan status produksi dicatat.

**Kriteria selesai:** seluruh 15 butir diverifikasi, bukti uji dicatat, tidak ada perubahan destruktif tanpa persetujuan, dan status rilis dinyatakan apa adanya.

## PROMPT 094 — Manajemen Konfigurasi dan Lingkungan

**Fokus:** config schema,  environment separation,  typed config,  safe defaults,  secret references,  validation at startup,  feature flags,  config versioning,  change review,  drift detection,  no secrets in client bundle,  rollback,  documentation,  tests,  ownership.

1. Config schema: Tujuan dan batas ruang lingkup ditetapkan; perubahan di luar topik tidak dilakukan.
2.  environment separation: Komponen yang sudah ada diaudit sebelum membuat implementasi baru.
3.  typed config: Kontrak data dan antarmuka ditulis agar dapat diuji secara otomatis.
4.  safe defaults: Validasi input dilakukan pada batas kepercayaan, bukan hanya di antarmuka.
5.  secret references: Kesalahan memiliki kode stabil dan pesan aman tanpa membocorkan rahasia.
6.  validation at startup: Operasi sensitif memerlukan autentikasi dan otorisasi server-side.
7.  feature flags: Perubahan data penting menghasilkan jejak audit yang dapat ditelusuri.
8.  config versioning: Perilaku gagal, timeout, retry, dan pemulihan ditentukan secara eksplisit.
9.  change review: Kompatibilitas dengan REICDB dan skema berversi diperiksa.
10.  drift detection: Antarmuka tetap responsif dan dapat diakses melalui keyboard.
11.  no secrets in client bundle: Data pribadi dan kredensial tidak dimasukkan ke log atau bundle publik.
12.  rollback: Pengujian unit, integrasi, atau kontrak disiapkan sesuai jenis perubahan.
13.  documentation: Dokumentasi operasi dan prosedur rollback disertakan.
14.  tests: GitHub Pages diperlakukan sebagai hosting statis; rahasia dan operasi tepercaya tetap di backend.
15.  ownership: Kriteria penerimaan, bukti validasi, risiko tersisa, dan status produksi dicatat.

**Kriteria selesai:** seluruh 15 butir diverifikasi, bukti uji dicatat, tidak ada perubahan destruktif tanpa persetujuan, dan status rilis dinyatakan apa adanya.

## PROMPT 095 — Integrasi dan Webhook

**Fokus:** integration registry,  provider interface,  credential vault,  signature verification,  timestamp tolerance,  replay protection,  idempotency keys,  retry with backoff,  delivery status,  dead-letter queue,  event versioning,  permission scopes,  disconnect flow,  audit,  contract tests.

1. Integration registry: Tujuan dan batas ruang lingkup ditetapkan; perubahan di luar topik tidak dilakukan.
2.  provider interface: Komponen yang sudah ada diaudit sebelum membuat implementasi baru.
3.  credential vault: Kontrak data dan antarmuka ditulis agar dapat diuji secara otomatis.
4.  signature verification: Validasi input dilakukan pada batas kepercayaan, bukan hanya di antarmuka.
5.  timestamp tolerance: Kesalahan memiliki kode stabil dan pesan aman tanpa membocorkan rahasia.
6.  replay protection: Operasi sensitif memerlukan autentikasi dan otorisasi server-side.
7.  idempotency keys: Perubahan data penting menghasilkan jejak audit yang dapat ditelusuri.
8.  retry with backoff: Perilaku gagal, timeout, retry, dan pemulihan ditentukan secara eksplisit.
9.  delivery status: Kompatibilitas dengan REICDB dan skema berversi diperiksa.
10.  dead-letter queue: Antarmuka tetap responsif dan dapat diakses melalui keyboard.
11.  event versioning: Data pribadi dan kredensial tidak dimasukkan ke log atau bundle publik.
12.  permission scopes: Pengujian unit, integrasi, atau kontrak disiapkan sesuai jenis perubahan.
13.  disconnect flow: Dokumentasi operasi dan prosedur rollback disertakan.
14.  audit: GitHub Pages diperlakukan sebagai hosting statis; rahasia dan operasi tepercaya tetap di backend.
15.  contract tests: Kriteria penerimaan, bukti validasi, risiko tersisa, dan status produksi dicatat.

**Kriteria selesai:** seluruh 15 butir diverifikasi, bukti uji dicatat, tidak ada perubahan destruktif tanpa persetujuan, dan status rilis dinyatakan apa adanya.

## PROMPT 096 — Privasi dan Tata Kelola Data

**Fokus:** data inventory,  classification,  purpose limitation,  minimization,  consent basis,  retention schedule,  deletion workflow,  export workflow,  access logging,  tenant boundaries,  redaction,  sensitive-field policy,  vendor review,  incident process,  compliance evidence.

1. Data inventory: Tujuan dan batas ruang lingkup ditetapkan; perubahan di luar topik tidak dilakukan.
2.  classification: Komponen yang sudah ada diaudit sebelum membuat implementasi baru.
3.  purpose limitation: Kontrak data dan antarmuka ditulis agar dapat diuji secara otomatis.
4.  minimization: Validasi input dilakukan pada batas kepercayaan, bukan hanya di antarmuka.
5.  consent basis: Kesalahan memiliki kode stabil dan pesan aman tanpa membocorkan rahasia.
6.  retention schedule: Operasi sensitif memerlukan autentikasi dan otorisasi server-side.
7.  deletion workflow: Perubahan data penting menghasilkan jejak audit yang dapat ditelusuri.
8.  export workflow: Perilaku gagal, timeout, retry, dan pemulihan ditentukan secara eksplisit.
9.  access logging: Kompatibilitas dengan REICDB dan skema berversi diperiksa.
10.  tenant boundaries: Antarmuka tetap responsif dan dapat diakses melalui keyboard.
11.  redaction: Data pribadi dan kredensial tidak dimasukkan ke log atau bundle publik.
12.  sensitive-field policy: Pengujian unit, integrasi, atau kontrak disiapkan sesuai jenis perubahan.
13.  vendor review: Dokumentasi operasi dan prosedur rollback disertakan.
14.  incident process: GitHub Pages diperlakukan sebagai hosting statis; rahasia dan operasi tepercaya tetap di backend.
15.  compliance evidence: Kriteria penerimaan, bukti validasi, risiko tersisa, dan status produksi dicatat.

**Kriteria selesai:** seluruh 15 butir diverifikasi, bukti uji dicatat, tidak ada perubahan destruktif tanpa persetujuan, dan status rilis dinyatakan apa adanya.

## PROMPT 097 — Pengujian End-to-End dan Browser

**Fokus:** critical user journeys,  test fixtures,  isolated test data,  desktop viewport,  mobile viewport,  keyboard path,  auth boundary,  gallery upload simulation,  admin approval flow,  file manager operations,  network failure,  retry behavior,  screenshot review,  flaky-test policy,  release evidence.

1. Critical user journeys: Tujuan dan batas ruang lingkup ditetapkan; perubahan di luar topik tidak dilakukan.
2.  test fixtures: Komponen yang sudah ada diaudit sebelum membuat implementasi baru.
3.  isolated test data: Kontrak data dan antarmuka ditulis agar dapat diuji secara otomatis.
4.  desktop viewport: Validasi input dilakukan pada batas kepercayaan, bukan hanya di antarmuka.
5.  mobile viewport: Kesalahan memiliki kode stabil dan pesan aman tanpa membocorkan rahasia.
6.  keyboard path: Operasi sensitif memerlukan autentikasi dan otorisasi server-side.
7.  auth boundary: Perubahan data penting menghasilkan jejak audit yang dapat ditelusuri.
8.  gallery upload simulation: Perilaku gagal, timeout, retry, dan pemulihan ditentukan secara eksplisit.
9.  admin approval flow: Kompatibilitas dengan REICDB dan skema berversi diperiksa.
10.  file manager operations: Antarmuka tetap responsif dan dapat diakses melalui keyboard.
11.  network failure: Data pribadi dan kredensial tidak dimasukkan ke log atau bundle publik.
12.  retry behavior: Pengujian unit, integrasi, atau kontrak disiapkan sesuai jenis perubahan.
13.  screenshot review: Dokumentasi operasi dan prosedur rollback disertakan.
14.  flaky-test policy: GitHub Pages diperlakukan sebagai hosting statis; rahasia dan operasi tepercaya tetap di backend.
15.  release evidence: Kriteria penerimaan, bukti validasi, risiko tersisa, dan status produksi dicatat.

**Kriteria selesai:** seluruh 15 butir diverifikasi, bukti uji dicatat, tidak ada perubahan destruktif tanpa persetujuan, dan status rilis dinyatakan apa adanya.

## PROMPT 098 — Dokumentasi dan Pusat Bantuan

**Fokus:** information architecture,  user guides,  admin guides,  API reference,  troubleshooting,  error glossary,  onboarding,  version labels,  screenshots policy,  searchable index,  ownership,  review cadence,  localization,  accessibility,  documentation tests.

1. Information architecture: Tujuan dan batas ruang lingkup ditetapkan; perubahan di luar topik tidak dilakukan.
2.  user guides: Komponen yang sudah ada diaudit sebelum membuat implementasi baru.
3.  admin guides: Kontrak data dan antarmuka ditulis agar dapat diuji secara otomatis.
4.  API reference: Validasi input dilakukan pada batas kepercayaan, bukan hanya di antarmuka.
5.  troubleshooting: Kesalahan memiliki kode stabil dan pesan aman tanpa membocorkan rahasia.
6.  error glossary: Operasi sensitif memerlukan autentikasi dan otorisasi server-side.
7.  onboarding: Perubahan data penting menghasilkan jejak audit yang dapat ditelusuri.
8.  version labels: Perilaku gagal, timeout, retry, dan pemulihan ditentukan secara eksplisit.
9.  screenshots policy: Kompatibilitas dengan REICDB dan skema berversi diperiksa.
10.  searchable index: Antarmuka tetap responsif dan dapat diakses melalui keyboard.
11.  ownership: Data pribadi dan kredensial tidak dimasukkan ke log atau bundle publik.
12.  review cadence: Pengujian unit, integrasi, atau kontrak disiapkan sesuai jenis perubahan.
13.  localization: Dokumentasi operasi dan prosedur rollback disertakan.
14.  accessibility: GitHub Pages diperlakukan sebagai hosting statis; rahasia dan operasi tepercaya tetap di backend.
15.  documentation tests: Kriteria penerimaan, bukti validasi, risiko tersisa, dan status produksi dicatat.

**Kriteria selesai:** seluruh 15 butir diverifikasi, bukti uji dicatat, tidak ada perubahan destruktif tanpa persetujuan, dan status rilis dinyatakan apa adanya.

## PROMPT 099 — Rilis Aman dan Deployment

**Fokus:** release candidate,  immutable commit SHA,  workflow tied to SHA,  build artifact,  provenance,  staging smoke tests,  migration gate,  backup gate,  rollback target,  Pages static boundary,  cache invalidation,  post-deploy smoke tests,  monitoring window,  release notes,  approval record.

1. Release candidate: Tujuan dan batas ruang lingkup ditetapkan; perubahan di luar topik tidak dilakukan.
2.  immutable commit SHA: Komponen yang sudah ada diaudit sebelum membuat implementasi baru.
3.  workflow tied to SHA: Kontrak data dan antarmuka ditulis agar dapat diuji secara otomatis.
4.  build artifact: Validasi input dilakukan pada batas kepercayaan, bukan hanya di antarmuka.
5.  provenance: Kesalahan memiliki kode stabil dan pesan aman tanpa membocorkan rahasia.
6.  staging smoke tests: Operasi sensitif memerlukan autentikasi dan otorisasi server-side.
7.  migration gate: Perubahan data penting menghasilkan jejak audit yang dapat ditelusuri.
8.  backup gate: Perilaku gagal, timeout, retry, dan pemulihan ditentukan secara eksplisit.
9.  rollback target: Kompatibilitas dengan REICDB dan skema berversi diperiksa.
10.  Pages static boundary: Antarmuka tetap responsif dan dapat diakses melalui keyboard.
11.  cache invalidation: Data pribadi dan kredensial tidak dimasukkan ke log atau bundle publik.
12.  post-deploy smoke tests: Pengujian unit, integrasi, atau kontrak disiapkan sesuai jenis perubahan.
13.  monitoring window: Dokumentasi operasi dan prosedur rollback disertakan.
14.  release notes: GitHub Pages diperlakukan sebagai hosting statis; rahasia dan operasi tepercaya tetap di backend.
15.  approval record: Kriteria penerimaan, bukti validasi, risiko tersisa, dan status produksi dicatat.

**Kriteria selesai:** seluruh 15 butir diverifikasi, bukti uji dicatat, tidak ada perubahan destruktif tanpa persetujuan, dan status rilis dinyatakan apa adanya.

## PROMPT 100 — Integrasi Platform dan Audit Kesiapan

**Fokus:** system inventory,  dependency map,  ownership map,  architecture decision records,  data-flow map,  security review,  performance review,  accessibility review,  API compatibility,  REICDB conformance,  backup evidence,  CI evidence,  deployment evidence,  unresolved-risk register,  go/no-go decision.

1. System inventory: Tujuan dan batas ruang lingkup ditetapkan; perubahan di luar topik tidak dilakukan.
2.  dependency map: Komponen yang sudah ada diaudit sebelum membuat implementasi baru.
3.  ownership map: Kontrak data dan antarmuka ditulis agar dapat diuji secara otomatis.
4.  architecture decision records: Validasi input dilakukan pada batas kepercayaan, bukan hanya di antarmuka.
5.  data-flow map: Kesalahan memiliki kode stabil dan pesan aman tanpa membocorkan rahasia.
6.  security review: Operasi sensitif memerlukan autentikasi dan otorisasi server-side.
7.  performance review: Perubahan data penting menghasilkan jejak audit yang dapat ditelusuri.
8.  accessibility review: Perilaku gagal, timeout, retry, dan pemulihan ditentukan secara eksplisit.
9.  API compatibility: Kompatibilitas dengan REICDB dan skema berversi diperiksa.
10.  REICDB conformance: Antarmuka tetap responsif dan dapat diakses melalui keyboard.
11.  backup evidence: Data pribadi dan kredensial tidak dimasukkan ke log atau bundle publik.
12.  CI evidence: Pengujian unit, integrasi, atau kontrak disiapkan sesuai jenis perubahan.
13.  deployment evidence: Dokumentasi operasi dan prosedur rollback disertakan.
14.  unresolved-risk register: GitHub Pages diperlakukan sebagai hosting statis; rahasia dan operasi tepercaya tetap di backend.
15.  go/no-go decision: Kriteria penerimaan, bukti validasi, risiko tersisa, dan status produksi dicatat.

**Kriteria selesai:** seluruh 15 butir diverifikasi, bukti uji dicatat, tidak ada perubahan destruktif tanpa persetujuan, dan status rilis dinyatakan apa adanya.

## Urutan penerapan

1. 081–085: kontrak layanan, media, workflow admin, aksesibilitas, dan performa.
2. 086–090: keamanan, REICDB, pencarian, notifikasi, dan File Manager.
3. 091–095: observabilitas, backup, CI, konfigurasi, dan integrasi.
4. 096–100: privasi, E2E, dokumentasi, rilis aman, dan audit kesiapan.

## Batasan produksi

GitHub Pages tidak menjalankan API, autentikasi tepercaya, transaksi REICDB, penyimpanan privat, maupun proses background. Fitur-fitur tersebut memerlukan backend dan penyimpanan terkelola yang tervalidasi. Tidak ada migrasi produksi, pembuatan resource berbiaya, penghapusan data, atau publikasi otomatis sebagai bagian dari paket prompt ini.
