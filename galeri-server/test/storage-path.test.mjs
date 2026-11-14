import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { resolveStoragePath } from '../src/storage-path.mjs';

test('storage keys resolve only inside the configured private root', () => {
  const root = path.resolve('/srv/planetbintang/rilemanajer/data/galeri');
  assert.equal(resolveStoragePath(root, 'media/user-1/media-1'), path.join(root, 'media', 'user-1', 'media-1'));
  assert.equal(resolveStoragePath(root, 'data/user_1/file-2'), path.join(root, 'data', 'user_1', 'file-2'));
});

test('storage resolver rejects traversal, absolute paths, separators and malformed segments', () => {
  const root = '/srv/galeri-data';
  for (const key of [
    '', '../outside', 'media/../../etc/passwd', '/etc/passwd',
    'media\\\\user\\\\file', 'media//file', 'media/./file',
    'media/../file', 'media/name with spaces', 'media/na\\0me'
  ]) {
    assert.throws(() => resolveStoragePath(root, key), /Storage key tidak valid/);
  }
});

test('storage resolver requires an explicit root and string key', () => {
  assert.throws(() => resolveStoragePath('', 'media/a'), /Storage root/);
  assert.throws(() => resolveStoragePath('/srv/data', null), /Storage key/);
});
