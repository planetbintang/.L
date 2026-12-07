#!/usr/bin/env node
/**
 * VendorDomain Marketplace integrity gate (051–075).
 * Run from any working directory: node vendordomain/marketplace/verify-marketplace.mjs
 * This checks repository files only; it does not contact registrar/provider APIs.
 */
import { readFile, access } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const registryPath = resolve(root, 'registry.json');
const expectedFiles = [
  'view.reic',
  'layout.reic',
  'theme.reicss',
  'tokens.reicss',
  'controller.reicjs',
  'adapter.reicjs',
  'schema.reicdb',
  'queries.reicdb',
  'workflow.reicg',
  'policy.reicg'
];
const errors = [];
const exists = async path => {
  try { await access(path); return true; } catch { return false; }
};

let registry;
try {
  registry = JSON.parse(await readFile(registryPath, 'utf8'));
} catch (error) {
  console.error('[FAIL] registry.json tidak dapat dibaca:', error.message);
  process.exit(1);
}

if (!Array.isArray(registry.modules)) errors.push('registry.modules harus berupa array');
if (registry.range !== '051-075') errors.push('registry.range harus 051-075');
if (registry.moduleCount !== 25) errors.push('registry.moduleCount harus 25');

const modules = Array.isArray(registry.modules) ? registry.modules : [];
const seen = new Set();

for (const module of modules) {
  const code = String(module.code ?? '');
  if (!/^0(5[1-9]|6[0-9]|7[0-5])$/.test(code)) {
    errors.push(`Kode modul di luar rentang: ${code || '(kosong)'}`);
    continue;
  }
  if (seen.has(code)) errors.push(`Kode modul duplikat: ${code}`);
  seen.add(code);

  if (!module.name || !module.function || !module.slug) {
    errors.push(`Metadata wajib tidak lengkap pada modul ${code}`);
  }
  if (!Array.isArray(module.files)) {
    errors.push(`Daftar file tidak valid pada modul ${code}`);
    continue;
  }
  for (const file of expectedFiles) {
    if (!module.files.includes(file)) errors.push(`Registry ${code} tidak mencantumkan ${file}`);
  }
  if (module.files.length !== expectedFiles.length) {
    errors.push(`Modul ${code} harus mencantumkan tepat ${expectedFiles.length} file`);
  }

  const moduleDir = resolve(root, module.path || '');
  for (const file of expectedFiles) {
    if (!(await exists(resolve(moduleDir, file)))) {
      errors.push(`File fisik hilang: ${module.path || '(path kosong)'}${file}`);
    }
  }
}

for (let id = 51; id <= 75; id++) {
  const code = String(id).padStart(3, '0');
  if (!seen.has(code)) errors.push(`Modul ${code} belum terdaftar`);
}

if (errors.length) {
  console.error(`[FAIL] Marketplace integrity: ${errors.length} masalah ditemukan.`);
  for (const error of errors) console.error(' - ' + error);
  process.exit(1);
}

console.log('[PASS] VendorDomain Marketplace 051–075');
console.log(`[PASS] ${modules.length} modul unik dan metadata lengkap`);
console.log(`[PASS] ${modules.length * expectedFiles.length} file fisik terdaftar dan tersedia`);
console.log('[INFO] Pemeriksaan provider, registrar, pembayaran, dan DNS live berada di luar gate ini.');
