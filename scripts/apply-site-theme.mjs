import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const THEME_HREF = "./site-retro-blue-theme.css?v=20261208-retro-white-blue-v1";
const SKIP_DIRS = new Set([".git", "node_modules", "vendor", "dist", "build", ".next"]);
const SKIP_FILES = new Set(["404.html"]);
let scanned = 0;
let updated = 0;

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) await walk(path.join(dir, entry.name));
      continue;
    }
    if (!entry.isFile() || !entry.name.toLowerCase().endsWith(".html")) continue;
    if (SKIP_FILES.has(entry.name.toLowerCase())) continue;

    const file = path.join(dir, entry.name);
    let html = await readFile(file, "utf8");
    scanned++;

    if (!/<head(?:\\s[^>]*)?>/i.test(html) || !/<\\/head\\s*>/i.test(html)) {
      console.warn(`SKIP no complete head: ${path.relative(ROOT, file)}`);
      continue;
    }

    const themePattern = /<link\\b[^>]*href=["'][^"']*site-retro-blue-theme\\.css(?:\\?[^"']*)?["'][^>]*>/i;
    if (themePattern.test(html)) {
      const next = html.replace(themePattern, `<link rel="stylesheet" href="${THEME_HREF}" />`);
      if (next !== html) {
        await writeFile(file, next, "utf8");
        updated++;
      }
      continue;
    }

    html = html.replace(/<\\/head\\s*>/i, `  <link rel="stylesheet" href="${THEME_HREF}" />\\n</head>`);
    await writeFile(file, html, "utf8");
    updated++;
  }
}

await walk(ROOT);
console.log(`Retro white-blue theme coverage: scanned=${scanned}, updated=${updated}`);
if (scanned === 0) throw new Error("No HTML pages found; refusing an empty theme rollout.");
