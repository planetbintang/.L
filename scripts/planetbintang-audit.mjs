#!/usr/bin/env node
/**
 * Read-only inventory and quality baseline for the PlanetBintang codebase.
 * This tool never edits, deletes, deploys, or transmits project files.
 */
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const value = (flag, fallback) => {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const cycle = value("--cycle", "manual");
const output = value("--output", "");
const root = process.cwd();
const ignored = new Set([".git", "node_modules", "vendor", "dist", "build", ".next", ".cache", "coverage"]);
const ext = new Map();
const top = new Map();
const markers = [];
const files = [];
let bytes = 0;

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ignored.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    const rel = path.relative(root, full).split(path.sep).join("/");
    if (entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) { walk(full); continue; }
    if (!entry.isFile()) continue;
    const stat = fs.statSync(full);
    files.push(rel);
    bytes += stat.size;
    const suffix = path.extname(entry.name).toLowerCase() || "[no extension]";
    ext.set(suffix, (ext.get(suffix) || 0) + 1);
    const first = rel.split("/")[0] || ".";
    top.set(first, (top.get(first) || 0) + 1);
    if (stat.size <= 1_000_000 && /\.(js|mjs|cjs|ts|tsx|jsx|php|py|yml|yaml|json|md)$/i.test(rel)) {
      const content = fs.readFileSync(full, "utf8");
      const lines = content.split(/\r?\n/);
      lines.forEach((line, index) => {
        if (/\b(TODO|FIXME|XXX)\b/.test(line) && markers.length < 500) {
          markers.push({ file: rel, line: index + 1, text: line.trim().slice(0, 180) });
        }
      });
    }
  }
}

walk(root);
files.sort();
const has = (p) => fs.existsSync(path.join(root, p));
const features = [
  ["Web entrypoint", ["index.html", "index.php", "src/index.ts", "src/main.ts", "app/page.tsx"]],
  ["Node package manifest", ["package.json"]],
  ["PHP Composer manifest", ["composer.json"]],
  ["CI workflow directory", [".github/workflows"]],
  ["Environment template", [".env.example", ".env.sample"]],
  ["Database migrations", ["database/migrations", "migrations"]],
  ["Automated tests", ["tests", "test", "__tests__"]],
  ["Documentation", ["README.md", "docs"]],
  ["Security policy", ["SECURITY.md"]],
  ["License", ["LICENSE", "LICENSE.md"]]
];
const lines = [
  "# PLANETBINTANG repository audit",
  "",
  `- Cycle: ${cycle}`,
  `- Timestamp (UTC): ${new Date().toISOString()}`,
  "- Mode: read-only; no source changes or deployment",
  `- Tracked working-tree files scanned: ${files.length}`,
  `- Approximate file bytes: ${bytes}`,
  "",
  "## Feature and engineering baseline",
  ...features.map(([name, paths]) => `- [${paths.some(has) ? "x" : " "}] ${name}: ${paths.filter(has).join(", ") || "not detected"}`),
  "",
  "## File types",
  ...[...ext.entries()].sort((a,b) => b[1]-a[1]).slice(0,40).map(([k,v]) => `- ${k}: ${v}`),
  "",
  "## Top-level directories",
  ...[...top.entries()].sort((a,b) => b[1]-a[1]).slice(0,40).map(([k,v]) => `- ${k}/: ${v} files`),
  "",
  "## TODO / FIXME / XXX markers (sample, max 500)",
  ...(markers.length ? markers.map(m => `- ${m.file}:${m.line}: ${m.text}`) : ["- None detected"]),
  "",
  "## Next safe engineering steps",
  "1. Review this inventory and map each existing module before editing.",
  "2. Add tests around existing behavior before refactoring.",
  "3. Implement missing backend modules behind authenticated, role-checked interfaces.",
  "4. Keep secrets in GitHub Actions secrets or the production secret manager; never commit them.",
  "5. Require backups, migrations, audit records, rollback plans and explicit approvals for production changes.",
  "6. Keep application deployment separate from this development/validation workflow."
];
const report = lines.join("\n") + "\n";
if (output) {
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, report);
}
console.log(report);
