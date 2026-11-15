import { randomUUID } from 'node:crypto';
import { deleteObject, getObject, listObjects, putObject } from '../core/storage-engine.mjs';

const NAMESPACE = 'galeri';
const MAX_MEDIA_BYTES = Number(process.env.GALERI_MAX_MEDIA_BYTES || 50 * 1024 * 1024);
const SAFE_EXT = /^[a-z0-9]{1,10}$/;

function cleanText(value, max = 180) {
  return String(value ?? '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, max);
}

export async function storeGaleriMedia({ data, originalName, mimeType, ownerId, visibility = 'private', title = '', description = '' }) {
  const bytes = Buffer.isBuffer(data) ? data : Buffer.from(data);
  if (!bytes.length || bytes.length > MAX_MEDIA_BYTES) throw new Error('Ukuran media GALERI tidak valid.');
  if (!ownerId) throw new Error('Identitas pemilik wajib diverifikasi oleh backend.');
  const extCandidate = cleanText(String(originalName || '').split('.').pop(), 10).toLowerCase();
  const extension = SAFE_EXT.test(extCandidate) ? extCandidate : 'bin';
  const id = randomUUID();
  const key = `media/${id}.${extension}`;
  const record = await putObject({
    namespace: NAMESPACE,
    key,
    data: bytes,
    contentType: cleanText(mimeType, 120) || 'application/octet-stream',
    metadata: {
      mediaId: id,
      ownerId: cleanText(ownerId, 160),
      originalName: cleanText(originalName, 240) || 'media',
      title: cleanText(title, 180),
      description: cleanText(description, 1200),
      visibility: visibility === 'public' ? 'public' : 'private'
    }
  });
  return { id, key: record.key, sizeBytes: record.bytes, sha256: record.sha256, contentType: record.contentType, visibility: record.metadata.visibility, storedAt: record.storedAt };
}

export async function readGaleriMedia({ key, requesterId, isAdmin = false }) {
  const records = await listObjects({ namespace: NAMESPACE, prefix: 'media' });
  const record = records.find(item => item.key === key);
  if (!record) throw new Error('Media GALERI tidak ditemukan.');
  const ownerId = record.metadata?.ownerId;
  if (record.metadata?.visibility !== 'public' && !isAdmin && (!requesterId || requesterId !== ownerId)) {
    throw new Error('Akses media GALERI ditolak.');
  }
  const result = await getObject({ namespace: NAMESPACE, key: record.key });
  return { ...result, record };
}

export async function listGaleriMedia({ requesterId, includePublic = true, isAdmin = false, limit = 100 } = {}) {
  const boundedLimit = Math.max(1, Math.min(200, Number(limit) || 100));
  const records = await listObjects({ namespace: NAMESPACE, prefix: 'media' });
  return records.filter(record => {
    const meta = record.metadata || {};
    return isAdmin || (requesterId && meta.ownerId === requesterId) || (includePublic && meta.visibility === 'public');
  }).slice(0, boundedLimit).map(record => ({
    // Preserve the stable media ID; fall back for records created before this metadata field existed.
    id: record.metadata?.mediaId || record.id,
    key: record.key,
    originalName: record.metadata?.originalName || 'media',
    title: record.metadata?.title || '',
    description: record.metadata?.description || '',
    mimeType: record.contentType,
    sizeBytes: record.bytes,
    visibility: record.metadata?.visibility || 'private',
    storedAt: record.storedAt
  }));
}

export async function removeGaleriMedia({ key, requesterId, isAdmin = false }) {
  const records = await listObjects({ namespace: NAMESPACE, prefix: 'media' });
  const record = records.find(item => item.key === key);
  if (!record) throw new Error('Media GALERI tidak ditemukan.');
  if (!isAdmin && (!requesterId || requesterId !== record.metadata?.ownerId)) throw new Error('Hanya pemilik atau admin yang dapat menghapus media.');
  await deleteObject({ namespace: NAMESPACE, key: record.key });
  return { id: record.id, deleted: true };
}
