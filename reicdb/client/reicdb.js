/* REICDB browser cache adapter — local-only, non-authoritative storage.
 * Do not store credentials, session tokens, private keys, or admin permissions here.
 */
(function (root) {
  "use strict";
  const DB_NAME = "planetbintang-reicdb";
  const DB_VERSION = 1;
  const STORES = ["records", "settings", "migration_log"];

  function open() {
    if (!root.indexedDB) return Promise.reject(new Error("IndexedDB tidak tersedia di browser ini."));
    return new Promise((resolve, reject) => {
      const request = root.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains("records")) {
          const store = db.createObjectStore("records", { keyPath: "id" });
          store.createIndex("entity", "entity", { unique: false });
          store.createIndex("updatedAt", "updatedAt", { unique: false });
          store.createIndex("deletedAt", "deletedAt", { unique: false });
        }
        if (!db.objectStoreNames.contains("settings")) {
          db.createObjectStore("settings", { keyPath: "key" });
        }
        if (!db.objectStoreNames.contains("migration_log")) {
          db.createObjectStore("migration_log", { keyPath: "version" });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("Gagal membuka REICDB."));
      request.onblocked = () => reject(new Error("Upgrade REICDB tertahan oleh tab lain yang masih terbuka."));
    });
  }

  function validateRecord(record) {
    if (!record || typeof record !== "object" || Array.isArray(record)) throw new TypeError("Record harus berupa objek.");
    if (typeof record.id !== "string" || !record.id.trim()) throw new TypeError("Record membutuhkan id.");
    if (typeof record.entity !== "string" || !/^[a-z][a-z0-9_]*$/.test(record.entity)) throw new TypeError("Nama entity tidak valid.");
    if (!Number.isInteger(record.schemaVersion) || record.schemaVersion < 1) throw new TypeError("schemaVersion tidak valid.");
    if (!record.data || typeof record.data !== "object" || Array.isArray(record.data)) throw new TypeError("data harus berupa objek.");
    const forbidden = /password|passwd|token|secret|session|private.?key|admin.?role/i;
    const inspect = (value, path) => {
      if (!value || typeof value !== "object") return;
      for (const [key, child] of Object.entries(value)) {
        if (forbidden.test(key)) throw new TypeError("Field sensitif tidak boleh disimpan di cache REICDB: " + path + key);
        inspect(child, path + key + ".");
      }
    };
    inspect(record.data, "");
    return record;
  }

  async function putRecord(input) {
    const now = new Date().toISOString();
    const record = validateRecord({
      ...input,
      createdAt: input.createdAt || now,
      updatedAt: now,
      revision: Number.isInteger(input.revision) ? input.revision + 1 : 1
    });
    const db = await open();
    try {
      await new Promise((resolve, reject) => {
        const tx = db.transaction("records", "readwrite");
        tx.objectStore("records").put(record);
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error || new Error("Gagal menyimpan record."));
        tx.onabort = () => reject(tx.error || new Error("Transaksi dibatalkan."));
      });
      return record;
    } finally { db.close(); }
  }

  async function getRecord(id) {
    const db = await open();
    try {
      return await new Promise((resolve, reject) => {
        const request = db.transaction("records", "readonly").objectStore("records").get(id);
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => reject(request.error);
      });
    } finally { db.close(); }
  }

  async function listRecords(entity) {
    const db = await open();
    try {
      return await new Promise((resolve, reject) => {
        const store = db.transaction("records", "readonly").objectStore("records");
        const request = entity ? store.index("entity").getAll(entity) : store.getAll();
        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(request.error);
      });
    } finally { db.close(); }
  }

  async function deleteRecord(id) {
    const db = await open();
    try {
      await new Promise((resolve, reject) => {
        const tx = db.transaction("records", "readwrite");
        tx.objectStore("records").delete(id);
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error || new Error("Penghapusan dibatalkan."));
      });
    } finally { db.close(); }
  }

  async function exportBackup() {
    const [records, settings] = await Promise.all([listRecords(), getSettings()]);
    return {
      format: "planetbintang-reicdb-backup",
      version: 1,
      exportedAt: new Date().toISOString(),
      scope: "local-browser-cache-only",
      records,
      settings
    };
  }

  async function getSettings() {
    const db = await open();
    try {
      return await new Promise((resolve, reject) => {
        const request = db.transaction("settings", "readonly").objectStore("settings").getAll();
        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(request.error);
      });
    } finally { db.close(); }
  }

  async function setSetting(key, value) {
    if (typeof key !== "string" || !key.trim()) throw new TypeError("Key pengaturan tidak valid.");
    if (/password|token|secret|session|private.?key/i.test(key)) throw new TypeError("Pengaturan sensitif tidak boleh disimpan.");
    const db = await open();
    try {
      await new Promise((resolve, reject) => {
        const tx = db.transaction("settings", "readwrite");
        tx.objectStore("settings").put({ key, value, updatedAt: new Date().toISOString() });
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error || new Error("Transaksi dibatalkan."));
      });
    } finally { db.close(); }
  }

  root.REICDB = Object.freeze({
    open, putRecord, getRecord, listRecords, deleteRecord, exportBackup, setSetting,
    stores: Object.freeze(STORES.slice()),
    scope: "local-browser-cache-only"
  });
})(typeof window !== "undefined" ? window : globalThis);
