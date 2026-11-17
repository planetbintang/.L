#!/usr/bin/env node
/**
 * VendorDomain Web Hosting 126–150 integrity gate.
 * Static validation only: it does not provision hosting or contact providers.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const parse = (p) => JSON.parse(read(p));
const exists = (p) => fs.existsSync(path.join(root, p));
const fail = (message) => { console.error(`FAIL: ${message}`); process.exitCode = 1; };
const pass = (message) => console.log(`PASS: ${message}`);

const registryPath = "vendordomain/hosting/registry.json";
const featuresPath = "vendordomain/features/index.json";
const dashboardPath = "vendordomain/index.html";
const hostingHomePath = "vendordomain/hosting/index.html";
const registry = parse(registryPath);
const featureIndex = parse(featuresPath);
const dashboard = read(dashboardPath);
const hostingHome = read(hostingHomePath);
const expectedFiles = [
  "index.html", "contract.reic", "view.reicss", "controller.reicjs",
  "data.reicdb", "workflow.reicg", "manifest.json", "schema.sql",
  "policy.yaml", "runbook.md"
];
const requiredKinds = [".reic", ".reicss", ".reicjs", ".reicdb", ".reicg"];

if (registry.range !== "126-150" || registry.systems?.length !== 25) {
  fail("Registry harus memuat tepat 25 sistem pada rentang 126–150.");
} else pass("Registry memuat 25 sistem 126–150.");

if (registry.file_count_per_system !== 10) fail("file_count_per_system harus 10.");
if (featureIndex.featureCount !== featureIndex.features?.length) {
  fail("featureCount tidak sama dengan jumlah feature.");
}
if (featureIndex.features?.length !== 500) fail("Direktori fitur harus mempertahankan 500 entri.");
else pass("Direktori VendorDomain mempertahankan 500 entri fitur.");

const featureById = new Map((featureIndex.features || []).map((item) => [item.id, item]));
let physicalCount = 0;
for (let id = 126; id <= 150; id++) {
  const item = registry.systems?.find((entry) => entry.id === id);
  if (!item) { fail(`Menu ${id} tidak ditemukan pada registry.`); continue; }
  const dir = `vendordomain/hosting/systems/${id}-${item.slug}`;
  if (item.files?.length !== 10 || expectedFiles.some((name) => !item.files.includes(name))) {
    fail(`Menu ${id} tidak memiliki 10 nama file yang diwajibkan.`);
  }
  for (const name of expectedFiles) {
    const filePath = `${dir}/${name}`;
    if (!exists(filePath)) fail(`File hilang: ${filePath}`);
    else physicalCount++;
  }
  for (const ext of requiredKinds) {
    if (!item.files.some((name) => name.endsWith(ext))) fail(`Menu ${id} tidak memiliki format ${ext}.`);
  }

  try {
    const contract = JSON.parse(read(`${dir}/contract.reic`));
    const manifest = JSON.parse(read(`${dir}/manifest.json`));
    if (contract.id !== id || manifest.id !== id) fail(`ID contract/manifest tidak cocok untuk menu ${id}.`);
    if (contract.access?.default_decision !== "DENY") fail(`Menu ${id} tidak default-deny.`);
    if (contract.productionReady !== false || manifest.productionReady !== false) {
      fail(`Menu ${id} tidak boleh ditandai production-ready tanpa aktivasi backend.`);
    }
    const policy = read(`${dir}/policy.yaml`);
    if (!/^\s*default:\s*DENY\s*$/m.test(policy)) fail(`Policy menu ${id} harus DENY.`);
    const page = read(`${dir}/index.html`);
    if (!page.includes("../../assets/hosting.css") || !page.includes("../../assets/hosting.js")) {
      fail(`Menu ${id} tidak terhubung ke aset workspace bersama.`);
    }
    if (!page.includes(item.name)) fail(`Judul halaman menu ${id} tidak cocok.`);
  } catch (error) {
    fail(`Validasi menu ${id} gagal: ${error.message}`);
  }

  const feature = featureById.get(id);
  if (!feature || feature.name !== item.name || feature.module !== "Web Hosting") {
    fail(`Feature registry tidak cocok dengan menu ${id}.`);
  } else {
    const detail = path.posix.normalize(path.posix.join("vendordomain/features", feature.detailPath || ""));
    if (!exists(detail)) fail(`Detail path fitur ${id} tidak ditemukan: ${detail}`);
    if (feature.productionReady !== false) fail(`Feature ${id} tidak boleh dinyatakan production-ready.`);
  }
}

if (physicalCount !== 250) fail(`Diharapkan 250 file fisik sistem; terverifikasi ${physicalCount}.`);
else pass("250 file fisik tersedia (10 × 25 sistem).");

if (!dashboard.includes("vd-hosting-126-150-navigation") || !dashboard.includes("./hosting/index.html")) {
  fail("Dashboard utama belum memiliki tautan Web Hosting.");
} else pass("Dashboard utama memiliki tautan Web Hosting.");

if (!hostingHome.includes("./systems/126-hosting-center/index.html") ||
    !hostingHome.includes("./systems/150-hosting-configuration/index.html")) {
  fail("Landing page hosting belum menghubungkan rentang menu 126–150.");
} else pass("Landing page hosting menghubungkan menu awal dan akhir.");

if (process.exitCode) {
  console.error("VendorDomain Hosting integrity gate FAILED.");
} else {
  console.log("VendorDomain Hosting integrity gate PASSED.");
}
