import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const root = await fs.mkdtemp(path.join(os.tmpdir(), 'galeri-rilemanajer-test-'));
process.env.RILEMANAJER_STORAGE_ROOT = root;
process.env.RILEMANAJER_MAX_OBJECT_BYTES = '1048576';
const adapter = await import('../rilemanajer/integrations/galeri-storage-adapter.mjs?test=' + Date.now());

test('GALERI stores, lists and reads private media only for its owner', async () => {
  const saved = await adapter.storeGaleriMedia({
    data: Buffer.from('galeri-media'),
    originalName: 'foto.png',
    mimeType: 'image/png',
    ownerId: 'account-1',
    title: 'Foto uji'
  });
  assert.equal(saved.visibility, 'private');
  const ownerList = await adapter.listGaleriMedia({ requesterId: 'account-1' });
  assert.equal(ownerList.length, 1);
  assert.equal(ownerList[0].title, 'Foto uji');
  await assert.rejects(
    () => adapter.readGaleriMedia({ key: saved.key, requesterId: 'account-2' }),
    /Akses media GALERI ditolak/
  );
  const read = await adapter.readGaleriMedia({ key: saved.key, requesterId: 'account-1' });
  assert.equal(read.data.toString(), 'galeri-media');
  assert.equal(read.record.metadata.ownerId, 'account-1');
});

test('GALERI public media can be listed without an account and deleted by its owner', async () => {
  const saved = await adapter.storeGaleriMedia({
    data: Buffer.from('public-media'),
    originalName: 'publik.webp',
    mimeType: 'image/webp',
    ownerId: 'account-2',
    visibility: 'public',
    title: 'Media publik'
  });
  const publicList = await adapter.listGaleriMedia({ includePublic: true });
  const listed = publicList.find(item => item.id === saved.id);
  assert.ok(listed, 'listing must expose the same stable media ID returned by storeGaleriMedia');
  assert.equal(listed.key, saved.key);
  const publicRead = await adapter.readGaleriMedia({ key: saved.key });
  assert.equal(publicRead.data.toString(), 'public-media');
  assert.equal(publicRead.record.metadata.mediaId, saved.id);
  await assert.rejects(
    () => adapter.removeGaleriMedia({ key: saved.key, requesterId: 'account-1' }),
    /Hanya pemilik atau admin/
  );
  const removed = await adapter.removeGaleriMedia({ key: saved.key, requesterId: 'account-2' });
  assert.equal(removed.deleted, true);
});
