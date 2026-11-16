import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const root = await fs.mkdtemp(path.join(os.tmpdir(), 'rilemanajer-test-'));
process.env.RILEMANAJER_STORAGE_ROOT = root;
process.env.RILEMANAJER_MAX_OBJECT_BYTES = '1024';
const storage = await import('../rilemanajer/core/storage-engine.mjs?test=' + Date.now());

test('writes, reads, measures and deletes a namespaced object', async () => {
  const saved = await storage.putObject({ namespace: 'reic', key: 'sessions/task-1.json', data: '{"ok":true}', contentType: 'application/json' });
  assert.equal(saved.namespace, 'reic');
  assert.equal(saved.bytes, 11);
  const loaded = await storage.getObject({ namespace: 'reic', key: 'sessions/task-1.json' });
  assert.equal(loaded.data.toString(), '{"ok":true}');
  assert.equal(loaded.sha256, saved.sha256);
  const capacity = await storage.inspectCapacity('reic');
  assert.equal(capacity.objects, 1);
  assert.ok(capacity.volumeTotalBytes > 0);
  await storage.deleteObject({ namespace: 'reic', key: 'sessions/task-1.json' });
  assert.equal((await storage.inspectCapacity('reic')).objects, 0);
});

test('rejects path traversal and unknown namespaces', async () => {
  await assert.rejects(() => storage.putObject({ namespace: 'reic', key: '../escape.txt', data: 'x' }), /Path objek tidak valid/);
  await assert.rejects(() => storage.inspectCapacity('unknown'), /Namespace penyimpanan tidak terdaftar/);
});

test('enforces the configured namespace quota while allowing same-key replacement', async () => {
  process.env.RILEMANAJER_QUOTA_BBBBBB = '3';
  await storage.putObject({ namespace: 'bbbbbb', key: 'small.bin', data: '123' });
  await storage.putObject({ namespace: 'bbbbbb', key: 'small.bin', data: '456' });
  assert.equal((await storage.getObject({ namespace: 'bbbbbb', key: 'small.bin' })).data.toString(), '456');
  assert.equal((await storage.inspectCapacity('bbbbbb')).usedBytes, 3);
  await assert.rejects(() => storage.putObject({ namespace: 'bbbbbb', key: 'large.bin', data: '4' }), /Kuota namespace/);
});


test('overwriting a key keeps one current index record and replaces its metadata', async () => {
  const key = 'objects/current.bin';
  const first = await storage.putObject({ namespace: 'reic', key, data: 'old-bytes', metadata: { revision: 1 } });
  const indexDir = path.join(root, '.index', 'reic');
  await fs.writeFile(path.join(indexDir, 'legacy-duplicate.json'), JSON.stringify({ ...first, metadata: { revision: 0 } }));

  await storage.putObject({ namespace: 'reic', key, data: 'new-bytes', metadata: { revision: 2 } });
  const listed = await storage.listObjects({ namespace: 'reic', prefix: 'objects' });
  const matches = listed.filter(item => item.key === key);
  assert.equal(matches.length, 1);
  assert.equal(matches[0].metadata.revision, 2);
  assert.equal((await storage.getObject({ namespace: 'reic', key })).data.toString(), 'new-bytes');

  const indexFiles = await fs.readdir(indexDir);
  const records = await Promise.all(indexFiles.filter(name => name.endsWith('.json')).map(async name =>
    JSON.parse(await fs.readFile(path.join(indexDir, name), 'utf8'))
  ));
  assert.equal(records.filter(record => record.key === key).length, 1);
});

test('list prefix matches a namespace folder boundary', async () => {
  await storage.putObject({ namespace: 'galeri', key: 'media/item.bin', data: 'media' });
  await storage.putObject({ namespace: 'galeri', key: 'media-old/item.bin', data: 'other' });
  const listed = await storage.listObjects({ namespace: 'galeri', prefix: 'media' });
  assert.deepEqual(listed.map(item => item.key), ['media/item.bin']);
});
