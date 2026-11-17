#!/usr/bin/env node
/**
 * Static release-integrity checks for the PlanetBintang .L repository.
 * Uses Node.js built-ins only; does not modify repository files.
 */
import { readdir, readFile, lstat } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const ignored = new Set([".git", "node_modules", ".next", "dist", "build", "coverage"]);
const findings = [];
const stats = { files: 0, html: 0, json: 0, references: 0 };

function report(level, file, message) {
  findings.push({ level, file: path.relative(root, file) || ".", message });
}

async function walk(dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch (error) {
    report("ERROR", dir, `cannot read directory: ${error.message}`);
    return [];
  }
  const files = [];
  for (const entry of entries) {
    if (ignored.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) files.push(...await walk(full));
    else if (entry.isFile()) files.push(full);
  }
  return files;
}

function cleanReference(raw) {
  const value = raw.trim().replaceAll("&amp;", "&");
  if (!value || value.startsWith("#")) return null;
  if (/^(?:https?:|mailto:|tel:|data:|blob:|javascript:)/i.test(value)) return null;
  const withoutQuery = value.split(/[?#]/, 1)[0];
  if (!withoutQuery) return null;
  try {
    return decodeURIComponent(withoutQuery);
  } catch {
    return withoutQuery;
  }
}

async function checkHtml(file, source) {
  const pattern = /\b(?:src|href)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi;
  for (const match of source.matchAll(pattern)) {
    const raw = match[1] ?? match[2] ?? match[3] ?? "";
    const ref = cleanReference(raw);
    if (ref === null) continue;
    stats.references++;
    const candidate = ref.startsWith("/")
      ? path.resolve(root, "." + ref)
      : path.resolve(path.dirname(file), ref);
    if (!candidate.startsWith(root + path.sep) && candidate !== root) {
      report("ERROR", file, `reference escapes repository root: ${raw}`);
      continue;
    }
    try {
      const info = await lstat(candidate);
      if (!info.isFile() && !info.isDirectory()) {
        report("ERROR", file, `referenced path is not a regular file or directory: ${raw}`);
      }
    } catch {
      report("ERROR", file, `missing local reference: ${raw}`);
    }
  }
}

async function main() {
  const files = await walk(root);
  stats.files = files.length;
  for (const file of files) {
    const ext = path.extname(file).toLowerCase();
    if (![".html", ".htm", ".json", ".js", ".mjs", ".cjs", ".css", ".md", ".yml", ".yaml"].includes(ext)) continue;
    let content;
    try {
      content = await readFile(file, "utf8");
    } catch (error) {
      report("ERROR", file, `cannot read file: ${error.message}`);
      continue;
    }

    if (/^(?:<<<<<<< |=======\s*$|>>>>>>> )/m.test(content)) {
      report("ERROR", file, "possible unresolved merge-conflict marker");
    }

    if (ext === ".json") {
      stats.json++;
      try {
        JSON.parse(content);
      } catch (error) {
        report("ERROR", file, `invalid JSON: ${error.message}`);
      }
    }

    if (ext === ".html" || ext === ".htm") {
      stats.html++;
      await checkHtml(file, content);
    }

    if (/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/.test(content)) {
      report("ERROR", file, "private-key header detected; inspect and rotate if real (value not printed)");
    }
    if (/\bgh[pousr]_[A-Za-z0-9]{20,}\b|\bgithub_pat_[A-Za-z0-9_]{20,}\b/.test(content)) {
      report("ERROR", file, "GitHub token-like value detected; inspect and rotate if real (value not printed)");
    }
    if (/\bAKIA[0-9A-Z]{16}\b/.test(content)) {
      report("ERROR", file, "AWS access-key-like value detected; inspect and rotate if real (value not printed)");
    }
  }

  const errors = findings.filter(item => item.level === "ERROR").length;
  const warnings = findings.filter(item => item.level === "WARN").length;
  console.log("PlanetBintang release-integrity report");
  console.log(JSON.stringify({ ...stats, errors, warnings }, null, 2));
  for (const item of findings) {
    console.log(`[${item.level}] ${item.file}: ${item.message}`);
  }
  if (errors > 0) process.exitCode = 1;
}

main().catch(error => {
  console.error("Release-integrity check failed:", error.message);
  process.exitCode = 1;
});
