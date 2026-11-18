import fs from "node:fs";
import path from "node:path";

const root = "vendordomain/advanced-center";
const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.reicdb"), "utf8"));
const groups = {
  "analytics-reporting": "analytics & reporting",
  "support-customer-service": "support & customer service",
  "system-administration": "system & administration",
  "integration-advanced-services": "integration & advanced services"
};
let created = 0;
for (const module of manifest.modules) {
  const slug = String(module.slug || module.route.split("/").filter(Boolean).pop()).replace(/[^a-z0-9-]/g, "");
  const dir = path.join(root, slug);
  fs.mkdirSync(dir, { recursive: true });
  const base = {
    moduleId: module.id,
    name: module.name,
    group: module.group,
    description: module.description || module.function || module.name,
    productionBoundary: "UI and module contract only; production persistence and privileged actions require authenticated VendorDomain API."
  };
  const files = {
    "module.reic": JSON.stringify({ ...base, entry: "index.html", styles: "module.reicss", runtime: "module.reicjs", data: "module.reicdb", config: "module.reicg" }, null, 2) + "\n",
    "api.reic": JSON.stringify({ ...base, version: "1.0", auth: "required", tenantScoped: true, endpoints: [{ method: "GET", path: "/api/vendordomain/modules/" + module.id, purpose: "read module records" }, { method: "POST", path: "/api/vendordomain/modules/" + module.id, purpose: "create validated record", csrf: true, audit: true }, { method: "PATCH", path: "/api/vendordomain/modules/" + module.id + "/:recordId", purpose: "update record", csrf: true, audit: true }, { method: "DELETE", path: "/api/vendordomain/modules/" + module.id + "/:recordId", purpose: "delete record", csrf: true, audit: true }] }, null, 2) + "\n",
    "permissions.reic": JSON.stringify({ ...base, roles: { owner: ["read", "create", "update", "delete", "configure", "export"], administrator: ["read", "create", "update", "delete", "export"], operator: ["read", "create", "update"], support: ["read", "create"], member: ["read"] }, enforcement: "server-side RBAC; browser state is never an authorization source" }, null, 2) + "\n",
    "tests.reic": JSON.stringify({ ...base, checks: ["module manifest entry exists", "module route resolves", "all required assets load", "input validation rejects malformed values", "tenant isolation enforced by API", "unauthorized writes rejected", "successful writes append audit event", "export respects caller permissions"], execution: "run through the repository test runner after backend integration" }, null, 2) + "\n",
    "README.md": "# " + module.id + " · " + module.name + "\n\n" + (module.description || module.function || "VendorDomain operational module.") + "\n\nGroup: " + (groups[module.group] || module.group) + "\n\nLayout: " + (module.layout || "Dedicated module workspace") + "\n\nAppearance: " + (module.appearance || "VendorDomain module console") + "\n\nThis module has its own REIC contract, UI, runtime, data definition, configuration, API contract, RBAC policy, test contract, and SQL migration. Browser-local drafts are not shared production records.\n",
    "migration.sql": "-- VendorDomain module " + module.id + ": " + module.name + "\nCREATE TABLE IF NOT EXISTS vendordomain_module_" + module.id + "_records (\n  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),\n  tenant_id uuid NOT NULL,\n  actor_id uuid NOT NULL,\n  payload jsonb NOT NULL DEFAULT '{}'::jsonb,\n  status text NOT NULL DEFAULT 'open',\n  created_at timestamptz NOT NULL DEFAULT now(),\n  updated_at timestamptz NOT NULL DEFAULT now()\n);\nCREATE INDEX IF NOT EXISTS idx_vd_module_" + module.id + "_tenant_created ON vendordomain_module_" + module.id + "_records (tenant_id, created_at DESC);\n-- Apply only through the controlled VendorDomain migration pipeline.\n"
  };
  for (const [name, content] of Object.entries(files)) {
    const target = path.join(dir, name);
    if (!fs.existsSync(target)) { fs.writeFileSync(target, content, "utf8"); created++; }
  }
}
console.log("VendorDomain Advanced Center: created " + created + " physical module artifacts across " + manifest.modules.length + " modules.");
