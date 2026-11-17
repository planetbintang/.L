#!/usr/bin/env node
import { readFile, mkdir, writeFile, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "generated");
const WRITE = process.argv.includes("--write");
const FORCE = process.argv.includes("--force");
const slugify = value => String(value || "feature").normalize("NFKD")
  .replace(/[\u0300-\u036f]/g, "").toLowerCase()
  .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 72) || "feature";
const pad = n => String(n).padStart(3, "0");

function makeFiles(feature) {
  const code = pad(feature.id);
  const slug = slugify(feature.slug || feature.name);
  const base = code + "-" + slug;
  const title = String(feature.name);
  const category = String(feature.category || "general");
  const moduleName = String(feature.module || "VendorDomain");
  const purpose = String(feature.function || feature.description || title);
  const fields = ["name", "status", "notes", "reference"];
  const actions = ["list", "create", "update", "archive"];
  const meta = { code, slug, title, category, moduleName, purpose };
  const files = [
    [base + "-menu-query.reic", [
      "# VendorDomain feature definition", "FEATURE " + code + " " + JSON.stringify(title),
      "MODULE " + JSON.stringify(moduleName), "CATEGORY " + JSON.stringify(category),
      "QUERY " + JSON.stringify(title), "PURPOSE " + JSON.stringify(purpose),
      "VIEW screen-query.reicss", "CONTROLLER controller-query.reicjs",
      "SCHEMA schema-query.reicdb", "WORKFLOW workflow-query.reicg",
      "POLICY tenant-isolated deny-by-default", "PROVIDER_ACTIONS server-adapter-required", "END"
    ].join("\n")],
    [base + "-menu-layout.reic", [
      "# Feature layout contract", "LAYOUT " + code + " " + JSON.stringify(title),
      "REGION header navigation content inspector status",
      "COMPONENT search-filter record-table detail-panel audit-trail",
      "RESPONSIVE desktop tablet mobile", "ACCESSIBILITY keyboard labels focus live-status",
      "ERROR_STATE preserve-input", "EMPTY_STATE show-guidance", "END"
    ].join("\n")],
    [base + "-screen-query.reicss", [
      "/* Feature-scoped styles */",
      '[data-feature="' + code + '"] .feature-title{color:var(--vd-accent,#73cfff)}',
      '[data-feature="' + code + '"] .feature-query{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px}',
      '[data-feature="' + code + '"] .feature-results{min-width:0;overflow:auto}',
      '[data-feature="' + code + '"] .feature-status{border-inline-start:3px solid var(--vd-accent,#73cfff);padding:8px 12px}',
      '@media(max-width:680px){[data-feature="' + code + '"] .feature-query{grid-template-columns:1fr}}'
    ].join("\n")],
    [base + "-screen-responsive.reicss", [
      "/* Responsive and accessible states */",
      '[data-feature="' + code + '"] :focus-visible{outline:2px solid var(--vd-accent,#73cfff);outline-offset:2px}',
      '[data-feature="' + code + '"] [aria-busy="true"]{cursor:progress;opacity:.72}',
      '[data-feature="' + code + '"] .is-empty{padding:24px;text-align:center;color:var(--vd-muted,#9cb2cc)}',
      '[data-feature="' + code + '"] .is-error{color:var(--vd-danger,#ff9a9a)}',
      '@media(prefers-reduced-motion:reduce){[data-feature="' + code + '"] *{transition:none!important}}'
    ].join("\n")],
    [base + "-controller-query.reicjs", [
      "// Feature controller; shared runtime enforces tenant and validation boundaries.",
      'import { createFeatureController } from "../../runtime/module-runtime.mjs";',
      "export const feature = Object.freeze(" + JSON.stringify({ ...meta, fields, actions }, null, 2) + ");",
      "export function createController(adapters = {}) { return createFeatureController(feature, adapters); }",
      "export function searchRecords(controller, query, records = []) { return controller.search(query, records); }"
    ].join("\n")],
    [base + "-service-query.reicjs", [
      "// Authenticated API boundary. Secrets and provider calls stay server-side.",
      "export const SERVICE_CODE = " + JSON.stringify(code) + ";",
      "export function createService(api, getSession) {",
      "  if (!api || typeof api.request !== 'function') throw new TypeError('API adapter required');",
      "  async function authenticated() { const s = await getSession?.(); if (!s?.authenticated) throw new Error('Authentication required'); }",
      "  return { async list(query = {}) { await authenticated(); return api.request('GET','/api/modules/' + SERVICE_CODE,{query}); },",
      "    async save(record) { await authenticated(); return api.request('POST','/api/modules/' + SERVICE_CODE,{body:record}); } };",
      "}"
    ].join("\n")],
    [base + "-schema-query.reicdb", [
      "-- Tenant-scoped PostgreSQL schema template; reconcile with deployed migrations first.",
      "CREATE TABLE IF NOT EXISTS vd_feature_" + code + " (",
      " id UUID PRIMARY KEY DEFAULT gen_random_uuid(),",
      " tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,",
      " name TEXT NOT NULL CHECK(length(name) BETWEEN 1 AND 200),",
      " status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','active','archived')),",
      " payload JSONB NOT NULL DEFAULT '{}'::jsonb,",
      " created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()",
      ");",
      "CREATE INDEX IF NOT EXISTS vd_feature_" + code + "_tenant_idx ON vd_feature_" + code + "(tenant_id,updated_at DESC);",
      "ALTER TABLE vd_feature_" + code + " ENABLE ROW LEVEL SECURITY;",
      "ALTER TABLE vd_feature_" + code + " FORCE ROW LEVEL SECURITY;"
    ].join("\n")],
    [base + "-seed-query.reicdb", [
      "-- Registry metadata only; no invented live provider status or pricing.",
      "INSERT INTO vd_module_registry(code,slug,name,category,status) VALUES(",
      "'" + code + "','" + slug + "'," + JSON.stringify(title) + "," + JSON.stringify(category) + ",'provider-gated')",
      "ON CONFLICT(code) DO UPDATE SET slug=EXCLUDED.slug,name=EXCLUDED.name,",
      "category=EXCLUDED.category,updated_at=now();"
    ].join("\n")],
    [base + "-manifest-query.reicg", JSON.stringify({
      schemaVersion: "1.0.0", ...meta,
      files: ["menu-query.reic", "menu-layout.reic", "screen-query.reicss",
        "screen-responsive.reicss", "controller-query.reicjs", "service-query.reicjs",
        "schema-query.reicdb", "seed-query.reicdb"],
      security: { tenantIsolation: true, secretsInBrowser: false, providerActions: "server-adapter-required" }
    }, null, 2)],
    [base + "-workflow-query.reicg", JSON.stringify({
      schemaVersion: "1.0.0", featureCode: code, feature: title,
      query: { searchableFields: fields, normalization: "NFKC", maxLength: 160 },
      workflow: ["authenticate", "resolve-tenant", "validate-input", "authorize-role", "persist", "audit"],
      actions: actions.map(action => ({ id: action, requiresApproval: ["update", "archive"].includes(action) })),
      tests: ["reject-unauthenticated", "reject-cross-tenant", "validate-fields", "audit-write"]
    }, null, 2)]
  ];
  return files.map(([name, content]) => ({
    path: path.join(OUT, code + "-" + slug, name), content: content + "\n"
  }));
}

async function main() {
  const registry = JSON.parse(await readFile(path.join(ROOT, "features/index.json"), "utf8"));
  if (!Array.isArray(registry.features) || registry.features.length !== 500) {
    throw new Error("Expected exactly 500 features in features/index.json");
  }
  const ids = new Set();
  const outputs = registry.features.flatMap(feature => {
    const code = pad(feature.id);
    if (ids.has(code)) throw new Error("Duplicate feature ID: " + code);
    ids.add(code);
    return makeFiles(feature);
  });
  if (outputs.length !== 5000) throw new Error("Generated file count is not 5,000");
  let existing = 0;
  for (const file of outputs) { try { await access(file.path); existing++; } catch {} }
  if (!WRITE) {
    console.log(JSON.stringify({ mode: "check", features: 500, files: 5000, existing, missing: 5000 - existing }, null, 2));
    return;
  }
  if (existing && !FORCE) throw new Error(existing + " output files exist; review them or pass --force");
  for (const file of outputs) {
    await mkdir(path.dirname(file.path), { recursive: true });
    await writeFile(file.path, file.content, "utf8");
  }
  console.log("Generated 5,000 feature-specific files under vendordomain/generated/");
}
main().catch(error => { console.error(error); process.exitCode = 1; });
