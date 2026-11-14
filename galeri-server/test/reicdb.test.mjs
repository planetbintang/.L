import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { openReicDb } from '../src/reicdb/engine.mjs';

async function fixture(t) {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'reicdb-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  return dir;
}

test('commits a batch atomically and reads it after reopen', async t => {
  const dir = await fixture(t);
  const db = await openReicDb(dir);
  await db.transaction(tx => {
    tx.put('users', 'u-1', { role: 'admin' });
    tx.put('profiles', 'u-1', { displayName: 'Owner' });
  });
  const reopened = await openReicDb(dir);
  assert.deepEqual(await reopened.get('users', 'u-1'), { role: 'admin' });
  assert.deepEqual(await reopened.list('profiles'), [{ key: 'u-1', value: { displayName: 'Owner' } }]);
  assert.equal((await reopened.verify()).sequence, 1);
});

test('does not write when a transaction callback fails', async t => {
  const dir = await fixture(t);
  const db = await openReicDb(dir);
  await assert.rejects(db.transaction(tx => {
    tx.put('users', 'u-1', { role: 'admin' });
    throw new Error('abort');
  }), /abort/);
  assert.equal(await db.get('users', 'u-1'), undefined);
  assert.equal((await db.verify()).sequence, 0);
});

test('deletes records and rejects invalid identifiers', async t => {
  const dir = await fixture(t);
  const db = await openReicDb(dir);
  await db.transaction(tx => tx.put('users', 'u-1', { active: true }));
  await db.transaction(tx => tx.delete('users', 'u-1'));
  assert.equal(await db.get('users', 'u-1'), undefined);
  await assert.rejects(db.get('../users', 'u-1'), /collection name/);
});

test('truncates a torn final WAL record but rejects a damaged committed record', async t => {
  const dir = await fixture(t);
  const db = await openReicDb(dir);
  await db.transaction(tx => tx.put('users', 'u-1', { active: true }));
  const wal = path.join(dir, 'records.wal');
  await writeFile(wal, (await readFile(wal)) + '{"torn":');
  assert.equal((await db.verify()).sequence, 1);
  const damaged = JSON.parse((await readFile(wal, 'utf8')).trim());
  damaged.checksum = '0'.repeat(64);
  await writeFile(wal, JSON.stringify(damaged) + '\n');
  await assert.rejects(db.verify(), /integrity\/sequence failure/);
});

test('rejects a second writer while a lock is present', async t => {
  const dir = await fixture(t);
  const db = await openReicDb(dir);
  await (await import('node:fs/promises')).mkdir(path.join(dir, '.writer-lock'));
  await assert.rejects(db.transaction(tx => tx.put('users', 'u-1', {})), error => error.code === 'REICDB_LOCKED');
});
