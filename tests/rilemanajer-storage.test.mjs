import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';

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


test('streams objects atomically and exposes a bounded read stream', async () => {
  const key = 'media/stream-user/streamed.bin';
  const payload = Buffer.from('stream-media');
  const saved = await storage.putObjectStream({
    namespace: 'galeri',
    key,
    stream: Readable.from([payload.subarray(0, 6), payload.subarray(6)]),
    contentType: 'application/octet-stream',
    expectedBytes: payload.length,
    metadata: { ownerId: 'stream-user' }
  });
  assert.equal(saved.bytes, payload.length);
  assert.equal(saved.sha256, (await import('node:crypto')).createHash('sha256').update(payload).digest('hex'));
  const opened = await storage.createObjectReadStream({ namespace: 'galeri', key });
  assert.equal(opened.bytes, payload.length);
  const chunks = [];
  for await (const chunk of opened.stream) chunks.push(chunk);
  assert.equal(Buffer.concat(chunks).toString(), payload.toString());
  const listed = await storage.listObjects({ namespace: 'galeri', prefix: 'media/stream-user' });
  assert.equal(listed.some(item => item.key === key && item.sha256 === saved.sha256), true);
});

test('stream upload rejects mismatched lengths and removes its temporary file', async () => {
  const key = 'media/stream-user/mismatch.bin';
  await assert.rejects(
    () => storage.putObjectStream({
      namespace: 'galeri',
      key,
      stream: Readable.from([Buffer.from('short')]),
      expectedBytes: 20
    }),
    error => error.status === 400
  );
  await assert.rejects(() => storage.getObject({ namespace: 'galeri', key }), { code: 'ENOENT' });
  const dir = path.join(root, 'galeri', 'media', 'stream-user');
  const names = await fs.readdir(dir);
  assert.equal(names.some(name => name.includes('mismatch.bin.tmp-')), false);
});

test('stream upload validates the header before making an object visible', async () => {
  const key = 'media/stream-user/invalid.png';
  await assert.rejects(
    () => storage.putObjectStream({
      namespace: 'galeri',
      key,
      stream: Readable.from([Buffer.from('not-an-image')]),
      expectedBytes: 12,
      validateHeader: header => header.subarray(0, 4).equals(Buffer.from([137, 80, 78, 71]))
    }),
    error => error.status === 415
  );
  await assert.rejects(() => storage.getObject({ namespace: 'galeri', key }), { code: 'ENOENT' });
});

test('stream upload does not replace an existing object', async () => {
  const key = 'media/stream-user/immutable.bin';
  await storage.putObjectStream({
    namespace: 'galeri',
    key,
    stream: Readable.from([Buffer.from('original')]),
    expectedBytes: 8
  });
  await assert.rejects(
    () => storage.putObjectStream({
      namespace: 'galeri',
      key,
      stream: Readable.from([Buffer.from('replacement')]),
      expectedBytes: 11
    }),
    error => error.code === 'EEXIST'
  );
  assert.equal((await storage.getObject({ namespace: 'galeri', key })).data.toString(), 'original');
});

test('stream upload enforces namespace quota before commit', async () => {
  process.env.RILEMANAJER_QUOTA_SNAPS = '3';
  await storage.putObjectStream({
    namespace: 'snaps',
    key: 'streamed.bin',
    stream: Readable.from([Buffer.from('123')]),
    expectedBytes: 3
  });
  await assert.rejects(
    () => storage.putObjectStream({
      namespace: 'snaps',
      key: 'second.bin',
      stream: Readable.from([Buffer.from('4')]),
      expectedBytes: 1
    }),
    error => error.status === 413
  );
  assert.equal((await storage.inspectCapacity('snaps')).usedBytes, 3);
});


test('stream upload enforces the actual byte limit before commit', async () => {
  const key = 'media/stream-user/oversize.bin';
  await assert.rejects(
    () => storage.putObjectStream({
      namespace: 'galeri',
      key,
      stream: Readable.from([Buffer.from('12345')]),
      maxBytes: 4,
      expectedBytes: 5
    }),
    error => error.status === 413
  );
  await assert.rejects(() => storage.getObject({ namespace: 'galeri', key }), { code: 'ENOENT' });
});
