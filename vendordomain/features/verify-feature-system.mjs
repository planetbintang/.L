#!/usr/bin/env node
/**
 * VendorDomain release validator.
 *
 * The current registry contains 500 browser feature pages (IDs 001-500)
 * plus 25 REIC engine modules (IDs 501-525, menu codes 376-400).
 * Those engine menu codes intentionally overlap the corresponding 376-400
 * browser feature codes. Validate the current canonical layout rather than
 * the retired layers/feature-NNN bundle layout.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const featureRoot = path.dirname(fileURLToPath(import.meta.url));
const vendorRoot = path.resolve(featureRoot, '..');
const repoRoot = path.resolve(vendorRoot, '..', '..');
const requireHtml = process.argv.includes('--require-html');
const errors = [];

function fail(message) { errors.push(message); }
function readJson(file, label) {
  try { return JSON.parse(readFileSync(file, 'utf8')); }
  catch (error) { fail(`${label}: JSON tidak dapat dibaca (${error.message})`); return null; }
}
function nonEmpty(file, label) {
  if (!existsSync(file)) { fail(`${label}: berkas tidak ditemukan (${path.relative(repoRoot, file)} )`); return false; }
  try {
    if (!readFileSync(file, 'utf8').trim()) { fail(`${label}: berkas kosong (${path.relative(repoRoot, file)})`); return false; }
  } catch (error) { fail(`${label}: tidak dapat dibaca (${error.message})`); return false; }
  return true;
}
function checkJs(file, label) {
  if (!existsSync(file)) { fail(`${label}: berkas tidak ditemukan (${path.relative(repoRoot, file)})`); return; }
  // REICJS is a project-specific source extension. Feed its contents to Node's
  // syntax checker through stdin so Node does not reject the filename suffix.
  const source = readFileSync(file, 'utf8');
  const result = spawnSync(process.execPath, ['--check', '--input-type=module'], {
    input: source,
    encoding: 'utf8',
  });
  if (result.status !== 0) fail(`${label}: sintaks JavaScript gagal — ${(result.stderr || result.stdout || 'unknown error').trim()}`);
}

const registry = readJson(path.join(featureRoot, 'index.json'), 'Registry fitur');
const features = Array.isArray(registry?.features) ? registry.features : [];
if (features.length !== 525) fail(`Registry harus memuat 525 entri (500 halaman + 25 modul REIC); ditemukan ${features.length}`);
if (registry?.featureCount !== 500) fail(`featureCount harus menyatakan 500 halaman browser; ditemukan ${registry?.featureCount}`);

const ids = new Set();
const byCode = new Map();
let pageCount = 0;
let engineCount = 0;

for (const feature of features) {
  const id = Number(feature.id);
  const code = String(feature.code || '');
  const slug = String(feature.slug || '');
  if (!Number.isInteger(id) || id < 1 || id > 525 || ids.has(id)) {
    fail(`ID fitur tidak valid atau duplikat: ${feature.id}`);
    continue;
  }
  ids.add(id);
  if (!/^\d{3}$/.test(code)) fail(`Fitur ID ${id}: kode menu tidak valid (${code})`);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) fail(`Fitur ${code}: slug tidak valid (${slug})`);
  const matches = byCode.get(code) || [];
  matches.push(id);
  byCode.set(code, matches);

  if (id <= 500) {
    pageCount += 1;
    const pageDir = path.join(featureRoot, 'pages', `feature-${String(id).padStart(3, '0')}`);
    const source = path.join(pageDir, 'index.reic');
    if (nonEmpty(source, `Halaman fitur ${code}`) && requireHtml) {
      const html = path.join(pageDir, 'index.html');
      if (!nonEmpty(html, `HTML fitur ${code}`)) continue;
    }
    if (feature.detailPath && !String(feature.detailPath).trim()) fail(`Fitur ${code}: detailPath kosong`);
  } else {
    engineCount += 1;
    const moduleDir = path.join(vendorRoot, 'reic-engine', 'modules', `${code}-${slug}`);
    const required = [
      'index.reic', 'view.reic', 'layout.reicss', 'tokens.reicss',
      'controller.reicjs', 'service.reicjs', 'manifest.reicg',
      'schema.reicdb', 'seed.reicdb', 'tests.reicg',
    ];
    for (const name of required) nonEmpty(path.join(moduleDir, name), `Modul REIC ${code}/${name}`);
    checkJs(path.join(moduleDir, 'controller.reicjs'), `Controller REIC ${code}`);
    checkJs(path.join(moduleDir, 'service.reicjs'), `Service REIC ${code}`);
  }
}

// IDs must be a continuous 001-525 sequence.
for (let id = 1; id <= 525; id += 1) if (!ids.has(id)) fail(`Registry kehilangan ID ${id}`);

// Codes 376-400 occur twice by design: once for the browser feature and once
// for the corresponding REIC engine module (IDs 501-525).
for (const [code, entries] of byCode) {
  const numericCode = Number(code);
  const expected = numericCode >= 376 && numericCode <= 400
    ? [numericCode, numericCode + 125]
    : [numericCode];
  if (JSON.stringify([...entries].sort((a,b)=>a-b)) !== JSON.stringify(expected)) {
    fail(`Kode menu ${code}: pemetaan ID tidak sesuai (${entries.join(', ')})`);
  }
}

if (pageCount !== 500) fail(`Jumlah halaman browser tidak sesuai: ${pageCount}/500`);
if (engineCount !== 25) fail(`Jumlah modul REIC tidak sesuai: ${engineCount}/25`);

for (const file of [
  path.join(featureRoot, 'feature-runtime.js'),
  path.join(vendorRoot, 'cloud', 'cloud.js'),
  path.join(vendorRoot, 'layer-system', 'runtime.js'),
  path.join(vendorRoot, 'layer-system', 'engine.js'),
]) checkJs(file, `Runtime ${path.relative(repoRoot, file)}`);

const portalFile = path.join(vendorRoot, 'index.html');
if (nonEmpty(portalFile, 'Portal utama')) {
  const portalHtml = readFileSync(portalFile, 'utf8');
  const scripts = [...portalHtml.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)]
    .map(match => match[1]).filter(source => source.trim());
  if (!scripts.length) fail('Portal utama: JavaScript inline tidak ditemukan');
  scripts.forEach((source, index) => {
    try { new vm.Script(source, { filename: `vendordomain/index.html:inline-${index + 1}` }); }
    catch (error) { fail(`Sintaks JavaScript inline portal gagal: ${error.message}`); }
  });
}

if (errors.length) {
  console.error(`VendorDomain feature validation gagal (${errors.length} masalah):`);
  for (const error of errors.slice(0, 100)) console.error(` - ${error}`);
  if (errors.length > 100) console.error(` - ... ${errors.length - 100} masalah lainnya`);
  process.exitCode = 1;
} else {
  console.log(`VendorDomain feature validation lulus: 500 halaman browser + 25 modul REIC; ${requireHtml ? 'HTML hasil build, sumber, dan runtime' : 'sumber dan runtime'} tervalidasi.`);
}
