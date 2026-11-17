import fs from 'node:fs/promises';
import { createReadStream, createWriteStream } from 'node:fs';
import { Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import path from 'node:path';
import { createHash, randomUUID } from 'node:crypto';

const ROOT = path.resolve(process.env.RILEMANAJER_STORAGE_ROOT || '/srv/planetbintang/rilemanajer/data');
const configuredMaxObjectBytes = Number(process.env.RILEMANAJER_MAX_OBJECT_BYTES || 50 * 1024 * 1024);
const MAX_OBJECT_BYTES = Number.isSafeInteger(configuredMaxObjectBytes) && configuredMaxObjectBytes > 0 ? configuredMaxObjectBytes : 50 * 1024 * 1024;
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
function indexFilename(key) {
  return `${createHash('sha256').update(key).digest('hex')}.json`;
}
async function persistIndexRecord(record) {
  const indexDir = path.join(ROOT, '.index', record.namespace);
  await fs.mkdir(indexDir, { recursive: true });
  const indexPath = path.join(indexDir, indexFilename(record.key));
  const indexTemp = `${indexPath}.tmp-${randomUUID()}`;
  try {
    await fs.writeFile(indexTemp, JSON.stringify(record, null, 2) + '\n', { mode: 0o600, flag: 'wx' });
    await fs.rename(indexTemp, indexPath);
  } finally {
    await fs.unlink(indexTemp).catch(() => {});
  }
  for (const entry of await fs.readdir(indexDir, { withFileTypes: true }).catch(() => [])) {
    if (!entry.isFile() || !entry.name.endsWith('.json') || entry.name === path.basename(indexPath)) continue;
    const legacyPath = path.join(indexDir, entry.name);
    try {
      const legacy = JSON.parse(await fs.readFile(legacyPath, 'utf8'));
      if (legacy.namespace === record.namespace && legacy.key === record.key) await fs.unlink(legacyPath);
    } catch { /* Preserve malformed records for manual audit. */ }
  }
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
  const normalizedKey = segments.join('/');
  const buffer = Buffer.isBuffer(data) ? data : Buffer.from(data);
  if (!buffer.length) throw new Error('Objek kosong tidak diizinkan.');
  if (buffer.length > MAX_OBJECT_BYTES) throw new Error('Objek melebihi batas ukuran per objek.');
  const target = withinRoot(path.join(ROOT, ns, ...segments));
  let existingBytes = 0;
  try {
    const existing = await fs.lstat(target);
    if (!existing.isFile()) throw new Error('Path objek tujuan bukan berkas reguler.');
    existingBytes = existing.size;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  const capacity = await inspectCapacity(ns);
  if (capacity.quotaBytes && capacity.usedBytes - existingBytes + buffer.length > capacity.quotaBytes) throw new Error('Kuota namespace SNAPS/RILEMANAJER tidak mencukupi.');
  await fs.mkdir(path.dirname(target), { recursive: true });
  const temp = `${target}.tmp-${randomUUID()}`;
  await fs.writeFile(temp, buffer, { flag: 'wx', mode: 0o600 });
  await fs.rename(temp, target);
  const record = { schemaVersion: 1, id: randomUUID(), namespace: ns, key: normalizedKey, bytes: buffer.length, sha256: createHash('sha256').update(buffer).digest('hex'), contentType, metadata, storedAt: new Date().toISOString() };
  await persistIndexRecord(record);
  return record;
}
export async function putObjectStream({
  namespace, key, stream, contentType = 'application/octet-stream', metadata = {},
  maxBytes = MAX_OBJECT_BYTES, expectedBytes, validateHeader
}) {
  const ns = namespaceName(namespace);
  const normalizedKey = safeSegments(key).join('/');
  if (!stream || typeof stream.pipe !== 'function') throw new TypeError('Stream objek wajib berupa readable stream.');
  const requestedLimit = Number(maxBytes);
  const limit = Number.isSafeInteger(requestedLimit) && requestedLimit > 0
    ? Math.min(MAX_OBJECT_BYTES, requestedLimit)
    : MAX_OBJECT_BYTES;
  if (expectedBytes !== undefined) {
    const declaredBytes = Number(expectedBytes);
    if (!Number.isSafeInteger(declaredBytes) || declaredBytes < 1) {
      throw Object.assign(new Error('Ukuran objek tidak sesuai metadata.'), { status: 400 });
    }
    if (declaredBytes > limit) {
      throw Object.assign(new Error('Ukuran objek melebihi batas upload.'), { status: 413 });
    }
  }

  const target = withinRoot(path.join(ROOT, ns, ...normalizedKey.split('/')));
  try {
    const existing = await fs.lstat(target);
    if (existing.isSymbolicLink() || !existing.isFile()) throw new Error('Path objek tujuan bukan berkas reguler.');
    throw Object.assign(new Error('Objek sudah ada dan tidak dapat ditimpa melalui upload.'), { code: 'EEXIST', status: 409 });
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  await fs.mkdir(path.dirname(target), { recursive: true });
  const temp = `${target}.tmp-${randomUUID()}`;
  let bytes = 0;
  let header = Buffer.alloc(0);
  const digest = createHash('sha256');
  const meter = new Transform({
    transform(chunk, encoding, callback) {
      bytes += chunk.length;
      if (bytes > limit) return callback(Object.assign(new Error('Objek melebihi batas ukuran upload.'), { status: 413 }));
      digest.update(chunk);
      if (header.length < 16) header = Buffer.concat([header, chunk.subarray(0, 16 - header.length)]);
      callback(null, chunk);
    }
  });

  let committed = false;
  try {
    await pipeline(stream, meter, createWriteStream(temp, { flags: 'wx', mode: 0o600 }));
    if (!bytes) throw Object.assign(new Error('Objek kosong tidak diizinkan.'), { status: 400 });
    if (expectedBytes !== undefined && bytes !== Number(expectedBytes)) {
      throw Object.assign(new Error('Ukuran file hasil upload tidak cocok dengan metadata.'), { status: 400 });
    }
    if (typeof validateHeader === 'function' && !(await validateHeader(header))) {
      throw Object.assign(new Error('Validasi signature objek gagal.'), { status: 415 });
    }

    const capacity = await inspectCapacity(ns);
    if (capacity.quotaBytes && capacity.usedBytes > capacity.quotaBytes) {
      throw Object.assign(new Error('Kuota namespace SNAPS/RILEMANAJER tidak mencukupi.'), { status: 413 });
    }

    await fs.link(temp, target);
    committed = true;
    await fs.unlink(temp);
    const record = {
      schemaVersion: 1,
      id: randomUUID(),
      namespace: ns,
      key: normalizedKey,
      bytes,
      sha256: digest.digest('hex'),
      contentType,
      metadata,
      storedAt: new Date().toISOString()
    };
    await persistIndexRecord(record);
    return record;
  } catch (error) {
    await fs.unlink(temp).catch(() => {});
    if (committed) await fs.unlink(target).catch(() => {});
    throw error;
  }
}
export async function getObject({ namespace, key }) {
  const ns = namespaceName(namespace);
  const target = withinRoot(path.join(ROOT, ns, ...safeSegments(key)));
  const data = await fs.readFile(target);
  return { data, bytes: data.length, sha256: createHash('sha256').update(data).digest('hex') };
}
export async function createObjectReadStream({ namespace, key }) {
  const ns = namespaceName(namespace);
  const target = withinRoot(path.join(ROOT, ns, ...safeSegments(key)));
  const info = await fs.lstat(target);
  if (info.isSymbolicLink() || !info.isFile()) throw new Error('Objek penyimpanan bukan berkas reguler.');
  return { stream: createReadStream(target), bytes: info.size };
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
  const latestByKey = new Map();
  for (const entry of await fs.readdir(indexDir, { withFileTypes: true }).catch(() => [])) {
    if (!entry.isFile() || !entry.name.endsWith('.json')) continue;
    try {
      const record = JSON.parse(await fs.readFile(path.join(indexDir, entry.name), 'utf8'));
      const prefixMatches = !normalizedPrefix || record.key === normalizedPrefix || record.key.startsWith(`${normalizedPrefix}/`);
      if (record.namespace !== ns || !prefixMatches) continue;
      const target = withinRoot(path.join(ROOT, ns, ...safeSegments(record.key)));
      const stat = await fs.stat(target);
      if (!stat.isFile()) continue;
      const candidate = { ...record, bytes: stat.size };
      const current = latestByKey.get(record.key);
      const candidateIsCanonical = entry.name === indexFilename(record.key);
      const currentIsCanonical = current?.indexName === indexFilename(record.key);
      if (!current || String(candidate.storedAt || '') > String(current.record.storedAt || '') ||
          (candidate.storedAt === current.record.storedAt && candidateIsCanonical && !currentIsCanonical)) {
        latestByKey.set(record.key, { record: candidate, indexName: entry.name });
      }
    } catch { /* Ignore stale or malformed index entries; preserve for audit. */ }
  }
  return [...latestByKey.values()].map(item => item.record).sort((a, b) => String(b.storedAt || '').localeCompare(String(a.storedAt || '')));
}
export async function listNamespaces() {
  const result = [];
  for (const namespace of NAMESPACES) result.push(await inspectCapacity(namespace));
  return result;
}
