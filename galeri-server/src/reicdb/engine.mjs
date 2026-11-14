import { createHash, randomUUID } from 'node:crypto';
import { mkdir, open, readFile, rm } from 'node:fs/promises';
import path from 'node:path';

const FORMAT_VERSION = 1;
const COLLECTION = /^[a-z][a-z0-9_]{0,62}$/;
const KEY = /^[A-Za-z0-9._:-]{1,200}$/;
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const clone = value => value === undefined ? undefined : structuredClone(value);

function validateCollection(name) {
  if (typeof name !== 'string' || !COLLECTION.test(name)) throw new TypeError('Invalid REICDB collection name');
}
function validateKey(key) {
  if (typeof key !== 'string' || !KEY.test(key)) throw new TypeError('Invalid REICDB record key');
}
function apply(state, operations) {
  for (const op of operations) {
    validateCollection(op.collection);
    validateKey(op.key);
    let collection = state.get(op.collection);
    if (!collection) state.set(op.collection, collection = new Map());
    if (op.type === 'put') collection.set(op.key, clone(op.value));
    else if (op.type === 'delete') collection.delete(op.key);
    else throw new Error('Unknown REICDB WAL operation');
  }
}
async function loadWal(file) {
  let bytes;
  try { bytes = await readFile(file); }
  catch (error) { if (error.code === 'ENOENT') return { state: new Map(), sequence: 0 }; throw error; }
  const state = new Map();
  let sequence = 0, offset = 0, validEnd = 0;
  while (offset < bytes.length) {
    const newline = bytes.indexOf(10, offset);
    if (newline === -1) break; // A final non-newline-terminated record is a torn write.
    const line = bytes.subarray(offset, newline).toString('utf8');
    let entry;
    try { entry = JSON.parse(line); }
    catch { throw new Error(`REICDB WAL corruption at byte ${offset}`); }
    const { checksum, ...payload } = entry;
    if (payload.version !== FORMAT_VERSION || !Number.isSafeInteger(payload.sequence) || payload.sequence !== sequence + 1 ||
        !Array.isArray(payload.operations) || checksum !== digest(payload)) {
      throw new Error(`REICDB WAL integrity/sequence failure at byte ${offset}`);
    }
    apply(state, payload.operations);
    sequence = payload.sequence;
    offset = newline + 1;
    validEnd = offset;
  }
  if (validEnd !== bytes.length) {
    const handle = await open(file, 'r+');
    try { await handle.truncate(validEnd); await handle.sync(); } finally { await handle.close(); }
  }
  return { state, sequence };
}
function validateState(state, schemas) {
  for (const [name, def] of Object.entries(schemas)) {
    const records = state.get(name) || new Map();
    for (const [key, row] of records) {
      if (!row || typeof row !== 'object' || Array.isArray(row)) throw new Error(name + ': record must be an object');
      for (const field of def.required || []) if (row[field] === undefined || row[field] === null || row[field] === '') throw new Error(name + ': required field ' + field);
      for (const [field, type] of Object.entries(def.fields || {})) {
        if (row[field] === undefined || row[field] === null) continue;
        const valid = type === 'string' ? typeof row[field] === 'string' : type === 'number' ? Number.isFinite(row[field]) : type === 'boolean' ? typeof row[field] === 'boolean' : type === 'object' ? typeof row[field] === 'object' : true;
        if (!valid) throw new Error(name + ': invalid type for ' + field);
      }
      for (const check of def.checks || []) if (!check.test(row)) throw new Error(name + ': check constraint ' + check.name + ' failed for ' + key);
    }
    for (const fields of def.unique || []) {
      const seen = new Set();
      for (const row of records.values()) {
        if (fields.some(field => row[field] === undefined || row[field] === null)) continue;
        const value = JSON.stringify(fields.map(field => row[field]));
        if (seen.has(value)) throw new Error(name + ': unique constraint ' + fields.join('_') + ' failed');
        seen.add(value);
      }
    }
    for (const fk of def.foreignKeys || []) for (const row of records.values()) {
      const value = row[fk.field];
      if (value !== undefined && value !== null && !(state.get(fk.collection) || new Map()).has(String(value))) throw new Error(name + ': foreign key ' + fk.field + ' references missing ' + fk.collection);
    }
  }
}

async function withLock(lockPath, action) {
  await mkdir(path.dirname(lockPath), { recursive: true, mode: 0o700 });
  try { await mkdir(lockPath, { mode: 0o700 }); }
  catch (error) {
    if (error.code === 'EEXIST') throw Object.assign(new Error('REICDB is locked by another process; inspect the lock owner before recovery'), { code: 'REICDB_LOCKED' });
    throw error;
  }
  try { return await action(); }
  finally { await rm(lockPath, { recursive: true, force: true }); }
}

/**
 * Experimental append-only REICDB WAL engine with schema validation and consistent snapshots.
 * Not connected to production GALERI API until migration and compatibility gates pass.
 */
export async function openReicDb(directory, { schemas = {} } = {}) {
  if (typeof directory !== 'string' || !directory.trim()) throw new TypeError('A private REICDB directory is required');
  const root = path.resolve(directory);
  await mkdir(root, { recursive: true, mode: 0o700 });
  const walPath = path.join(root, 'records.wal');
  const lockPath = path.join(root, '.writer-lock');

  async function readWithLock(collection, key) {
    validateCollection(collection); validateKey(key);
    return withLock(lockPath, async () => {
      const { state } = await loadWal(walPath);
      return clone(state.get(collection)?.get(key));
    });
  }
  return Object.freeze({
    async get(collection, key) { return readWithLock(collection, key); },
    async list(collection) {
      validateCollection(collection);
      return withLock(lockPath, async () => {
        const { state } = await loadWal(walPath);
        return [...(state.get(collection) || new Map()).entries()].map(([key, value]) => ({ key, value: clone(value) }));
      });
    },
    async exportSnapshot(collections) {
      if (!Array.isArray(collections) || !collections.length) throw new TypeError('Explicit collection list required');
      return withLock(lockPath, async () => {
        const { state, sequence } = await loadWal(walPath);
        validateState(state, schemas);
        const records = {};
        for (const name of collections) {
          validateCollection(name);
          records[name] = [...(state.get(name) || new Map()).entries()].map(([key, value]) => ({ key, value: clone(value) }));
        }
        return { sequence, records };
      });
    },
    async transaction(callback) {
      if (typeof callback !== 'function') throw new TypeError('transaction requires a callback');
      return withLock(lockPath, async () => {
        const { state, sequence } = await loadWal(walPath);
        const operations = [];
        const tx = Object.freeze({
          get(collection, key) {
            validateCollection(collection); validateKey(key);
            const pending = [...operations].reverse().find(op => op.collection === collection && op.key === key);
            if (pending) return pending.type === 'delete' ? undefined : clone(pending.value);
            return clone(state.get(collection)?.get(key));
          },
          put(collection, key, value) {
            validateCollection(collection); validateKey(key);
            if (value === undefined) throw new TypeError('REICDB cannot store undefined');
            const serialized = JSON.stringify(value);
            if (serialized === undefined) throw new TypeError('REICDB values must be JSON serializable');
            operations.push({ type: 'put', collection, key, value: JSON.parse(serialized) });
          },
          delete(collection, key) {
            validateCollection(collection); validateKey(key);
            operations.push({ type: 'delete', collection, key });
          },
        });
        const result = await callback(tx);
        if (!operations.length) return result;
        // Validate the complete post-transaction state before writing any WAL bytes.
        // This keeps unique, foreign-key, required-field and check rules atomic.
        const candidate = new Map([...state.entries()].map(([name, records]) => [name, new Map([...records.entries()].map(([key, value]) => [key, clone(value)]))]));
        apply(candidate, operations);
        validateState(candidate, schemas);
        const payload = { version: FORMAT_VERSION, sequence: sequence + 1, transactionId: randomUUID(), operations };
        const line = JSON.stringify({ ...payload, checksum: digest(payload) }) + '\n';
        const handle = await open(walPath, 'a', 0o600);
        try { await handle.writeFile(line, 'utf8'); await handle.sync(); }
        finally { await handle.close(); }
        return result;
      });
    },
    async verify() {
      return withLock(lockPath, async () => {
        const { state, sequence } = await loadWal(walPath);
        let records = 0;
        for (const collection of state.values()) records += collection.size;
        return { formatVersion: FORMAT_VERSION, sequence, records, integrity: 'ok', mode: 'experimental-wal-prototype' };
      });
    },
  });
}
