/* REICDB browser cache adapter.
 * Local-only cache for non-sensitive drafts. Not a server database,
 * authentication mechanism, or authorization boundary.
 */
const DB_NAME = "planetbintang-reicdb-cache";
const DB_VERSION = 1;
const STORE = "drafts";
const MAX_RECORD_BYTES = 256 * 1024;

function requestResult(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("IndexedDB request failed"));
  });
}

function openDatabase() {
  if (!globalThis.indexedDB) {
    return Promise.reject(new Error("IndexedDB tidak tersedia pada browser ini."));
  }
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, { keyPath: "id" });
        store.createIndex("updatedAt", "updatedAt");
        store.createIndex("namespace", "namespace");
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Tidak dapat membuka cache REICDB."));
    request.onblocked = () => reject(new Error("Pembaruan cache tertahan oleh tab lain."));
  });
}

function validateDraft(record) {
  if (!record || typeof record !== "object" || Array.isArray(record)) {
    throw new TypeError("Draft harus berupa objek.");
  }
  if (typeof record.id !== "string" || !record.id.trim() || record.id.length > 160) {
    throw new TypeError("ID draft tidak valid.");
  }
  if (typeof record.namespace !== "string" || !/^[a-z][a-z0-9._-]{0,63}$/.test(record.namespace)) {
    throw new TypeError("Namespace draft tidak valid.");
  }
  if (!record.payload || typeof record.payload !== "object" || Array.isArray(record.payload)) {
    throw new TypeError("Payload draft harus berupa objek.");
  }
  const serialized = JSON.stringify(record);
  if (new TextEncoder().encode(serialized).byteLength > MAX_RECORD_BYTES) {
    throw new RangeError("Ukuran draft melebihi batas 256 KiB.");
  }
  return {
    id: record.id,
    namespace: record.namespace,
    payload: record.payload,
    updatedAt: new Date().toISOString()
  };
}

export async function saveDraft(record) {
  const safeRecord = validateDraft(record);
  const db = await openDatabase();
  try {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(safeRecord);
    await new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error || new Error("Gagal menyimpan draft."));
      tx.onabort = () => reject(tx.error || new Error("Transaksi dibatalkan."));
    });
    return safeRecord;
  } finally {
    db.close();
  }
}

export async function getDraft(id) {
  if (typeof id !== "string" || !id.trim()) throw new TypeError("ID draft tidak valid.");
  const db = await openDatabase();
  try {
    const tx = db.transaction(STORE, "readonly");
    return await requestResult(tx.objectStore(STORE).get(id));
  } finally {
    db.close();
  }
}

export async function listDrafts(namespace) {
  if (typeof namespace !== "string" || !/^[a-z][a-z0-9._-]{0,63}$/.test(namespace)) {
    throw new TypeError("Namespace draft tidak valid.");
  }
  const db = await openDatabase();
  try {
    const tx = db.transaction(STORE, "readonly");
    return await requestResult(tx.objectStore(STORE).index("namespace").getAll(namespace));
  } finally {
    db.close();
  }
}

export async function deleteDraft(id) {
  if (typeof id !== "string" || !id.trim()) throw new TypeError("ID draft tidak valid.");
  const db = await openDatabase();
  try {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).delete(id);
    await new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error || new Error("Gagal menghapus draft."));
      tx.onabort = () => reject(tx.error || new Error("Transaksi dibatalkan."));
    });
  } finally {
    db.close();
  }
}
