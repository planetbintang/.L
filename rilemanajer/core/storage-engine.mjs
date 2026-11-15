import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash, randomUUID } from 'node:crypto';

const ROOT = path.resolve(process.env.RILEMANAJER_STORAGE_ROOT || '/srv/planetbintang/rilemanajer/data');
const MAX_OBJECT_BYTES = Number(process.env.RILEMANAJER_MAX_OBJECT_BYTES || 50 * 1024 * 1024);
const NAMESPACES = new Set(['planetbintang','reic','snaps','pppppp','bbbbbb','rrppbb','galeri','applications','documents','configuration','archives']);

function namespaceName(value) {
  const name = String(value || '').toLowerCase();
  if (!NAMESPACES.has(name)) throw new Error('Namespace penyimpanan tidak terdaftar.');
  return name;
}
function safeSegments(value) {
  const parts = String(value || '').replaceAll('\\','/').split('/');
  if (!value || path.isAbsolute(String(value)) || parts.some(p => !p || p === '.' || p === '..' || !/^[a-zA-Z0-9._-]+$/.test(p))) {
    throw new Error('Path objek tidak valid.');
  }
  return parts;
}
function withinRoot(candidate) {
  const relative = path.relative(ROOT, candidate);
  if (!relative || relative.startsWith('..') || path.isAbsolute(relative)) throw new Error('Path keluar dari storage root.');
  return candidate;
}
async function usage(dir) {
  let bytes = 0;
  let objects = 0;
  async function walk(current) {
    for (const entry of await fs.readdir(current, { withFileTypes: true }).catch(() => [])) {
      const full = path.join(current, entry.name);
      if (entry.isSymbolicLink()) continue;
      if (entry.isDirectory()) await walk(full);
      else if (entry.isFile()) { const stat = await fs.stat(full); bytes += stat.size; objects += 1; }
    }
  }
  await walk(dir);
  return { bytes, objects };
}
export async function inspectCapacity(namespace) {
  const ns = namespaceName(namespace);
  const base = path.join(ROOT, ns);
  await fs.mkdir(ROOT, { recursive: true });
  const used = await usage(base);
  const stat = await fs.statfs(ROOT);
  const volumeTotalBytes = Number(stat.blocks) * Number(stat.bsize);
  const volumeAvailableBytes = Number(stat.bavail) * Number(stat.bsize);
  const quota = Number(process.env[`RILEMANAJER_QUOTA_${ns.toUpperCase()}`] || 0);
  return { namespace: ns, root: base, usedBytes: used.bytes, objects: used.objects, quotaBytes: quota || null, remainingBytes: quota ? Math.max(0, quota - used.bytes) : volumeAvailableBytes, quotaMode: quota ? 'configured-logical-limit' : 'measured-volume-availability', volumeTotalBytes, volumeAvailableBytes, measuredAt: new Date().toISOString() };
}
export async function putObject({ namespace, key, data, contentType = 'application/octet-stream', metadata = {} }) {
  const ns = namespaceName(namespace);
  const segments = safeSegments(key);
  const buffer = Buffer.isBuffer(data) ? data : Buffer.from(data);
  if (!buffer.length) throw new Error('Objek kosong tidak diizinkan.');
  if (buffer.length > MAX_OBJECT_BYTES) throw new Error('Objek melebihi batas ukuran per objek.');
  const capacity = await inspectCapacity(ns);
  if (capacity.quotaBytes && capacity.usedBytes + buffer.length > capacity.quotaBytes) throw new Error('Kuota namespace SNAPS/RILEMANAJER tidak mencukupi.');
  const target = withinRoot(path.join(ROOT, ns, ...segments));
  await fs.mkdir(path.dirname(target), { recursive: true });
  const temp = `${target}.tmp-${randomUUID()}`;
  await fs.writeFile(temp, buffer, { flag: 'wx', mode: 0o600 });
  await fs.rename(temp, target);
  const record = { schemaVersion: 1, id: randomUUID(), namespace: ns, key: segments.join('/'), bytes: buffer.length, sha256: createHash('sha256').update(buffer).digest('hex'), contentType, metadata, storedAt: new Date().toISOString() };
  const indexDir = path.join(ROOT, '.index', ns);
  await fs.mkdir(indexDir, { recursive: true });
  await fs.writeFile(path.join(indexDir, `${record.id}.json`), JSON.stringify(record, null, 2) + '\n', { mode: 0o600, flag: 'wx' });
  return record;
}
export async function getObject({ namespace, key }) {
  const ns = namespaceName(namespace);
  const target = withinRoot(path.join(ROOT, ns, ...safeSegments(key)));
  const data = await fs.readFile(target);
  return { data, bytes: data.length, sha256: createHash('sha256').update(data).digest('hex') };
}
export async function deleteObject({ namespace, key }) {
  const ns = namespaceName(namespace);
  const segments = safeSegments(key);
  const target = withinRoot(path.join(ROOT, ns, ...segments));
  await fs.unlink(target);
  const indexDir = path.join(ROOT, '.index', ns);
  for (const entry of await fs.readdir(indexDir, { withFileTypes: true }).catch(() => [])) {
    if (!entry.isFile() || !entry.name.endsWith('.json')) continue;
    const indexPath = path.join(indexDir, entry.name);
    try {
      const record = JSON.parse(await fs.readFile(indexPath, 'utf8'));
      if (record.key === segments.join('/')) await fs.unlink(indexPath);
    } catch { /* Preserve malformed records for manual audit. */ }
  }
  return { namespace: ns, key: segments.join('/'), deleted: true };
}

export async function listObjects({ namespace, prefix = '' } = {}) {
  const ns = namespaceName(namespace);
  const normalizedPrefix = prefix ? safeSegments(prefix).join('/') : '';
  const indexDir = path.join(ROOT, '.index', ns);
  const records = [];
  for (const entry of await fs.readdir(indexDir, { withFileTypes: true }).catch(() => [])) {
    if (!entry.isFile() || !entry.name.endsWith('.json')) continue;
    try {
      const record = JSON.parse(await fs.readFile(path.join(indexDir, entry.name), 'utf8'));
      if (record.namespace !== ns || (normalizedPrefix && !record.key.startsWith(normalizedPrefix))) continue;
      const target = withinRoot(path.join(ROOT, ns, ...safeSegments(record.key)));
      const stat = await fs.stat(target);
      if (stat.isFile()) records.push({ ...record, bytes: stat.size });
    } catch { /* Ignore stale or malformed index entries; preserve for audit. */ }
  }
  return records.sort((a, b) => b.storedAt.localeCompare(a.storedAt));
}

export async function listNamespaces() {
  const result = [];
  for (const namespace of NAMESPACES) result.push(await inspectCapacity(namespace));
  return result;
}
