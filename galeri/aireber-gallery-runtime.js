/* AIREBER Gallery Runtime — browser-local persistence layer.
 * Provides real IndexedDB storage for this browser. It is NOT a server database,
 * does not authenticate users, and does not replace server-side authorization.
 */
(() => {
  'use strict';

  const DB_NAME = 'AIREBER_GALLERY';
  const DB_VERSION = 1;
  const STORES = ['media', 'events', 'settings'];
  let databasePromise;

  function requestResult(request) {
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Operasi AIREBER gagal.'));
    });
  }

  function openDatabase() {
    if (databasePromise) return databasePromise;
    databasePromise = new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) {
        reject(new Error('Browser ini tidak mendukung IndexedDB.'));
        return;
      }
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains('media')) {
          const media = db.createObjectStore('media', { keyPath: 'id' });
          media.createIndex('createdAt', 'createdAt');
          media.createIndex('deletedAt', 'deletedAt');
          media.createIndex('title', 'title');
        }
        if (!db.objectStoreNames.contains('events')) {
          const events = db.createObjectStore('events', { keyPath: 'id' });
          events.createIndex('createdAt', 'createdAt');
        }
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Database AIREBER tidak dapat dibuka.'));
      request.onblocked = () => reject(new Error('Pembaruan AIREBER tertahan oleh tab lain. Tutup tab Galeri lain lalu coba lagi.'));
    });
    return databasePromise;
  }

  async function transact(storeName, mode, operation) {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, mode);
      const store = tx.objectStore(storeName);
      let result;
      try { result = operation(store); }
      catch (error) { reject(error); return; }
      tx.oncomplete = () => resolve(result && typeof result.then === 'function' ? result : result);
      tx.onerror = () => reject(tx.error || new Error('Transaksi AIREBER gagal.'));
      tx.onabort = () => reject(tx.error || new Error('Transaksi AIREBER dibatalkan.'));
    });
  }

  function makeId() {
    return 'ab-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  function emit(name, detail) {
    window.dispatchEvent(new CustomEvent('aireber:' + name, { detail }));
  }

  async function logEvent(action, detail = {}) {
    const event = { id: makeId(), action, detail, createdAt: new Date().toISOString() };
    await transact('events', 'readwrite', store => store.put(event));
    emit('activity', event);
    return event;
  }

  function validateMedia(file, options = {}) {
    if (!(file instanceof Blob)) throw new TypeError('Berkas media tidak valid.');
    const maxBytes = Number(options.maxBytes || 25 * 1024 * 1024);
    const allowed = options.allowedTypes || ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm'];
    if (!allowed.includes(file.type)) throw new Error('Format media tidak diizinkan: ' + (file.type || 'tidak diketahui'));
    if (file.size <= 0 || file.size > maxBytes) throw new Error('Ukuran media harus antara 1 byte dan ' + Math.round(maxBytes / 1024 / 1024) + ' MB.');
    return true;
  }

  async function saveMedia(file, metadata = {}, options = {}) {
    validateMedia(file, options);
    const now = new Date().toISOString();
    const item = {
      id: metadata.id || makeId(),
      title: String(metadata.title || file.name || 'Media tanpa judul').trim().slice(0, 180),
      description: String(metadata.description || '').trim().slice(0, 2000),
      category: String(metadata.category || 'Umum').trim().slice(0, 80),
      fileName: String(file.name || 'media').slice(0, 255),
      mimeType: file.type,
      sizeBytes: file.size,
      blob: file,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
      source: 'browser-local'
    };
    await transact('media', 'readwrite', store => store.put(item));
    await logEvent('media.saved', { id: item.id, title: item.title, sizeBytes: item.sizeBytes });
    emit('media-saved', { id: item.id, title: item.title });
    return publicRecord(item);
  }

  function publicRecord(item) {
    const { blob, ...record } = item;
    return record;
  }

  async function listMedia(options = {}) {
    const db = await openDatabase();
    const all = await requestResult(db.transaction('media', 'readonly').objectStore('media').getAll());
    const includeDeleted = Boolean(options.includeDeleted);
    const query = String(options.query || '').toLocaleLowerCase('id');
    return all
      .filter(item => includeDeleted || !item.deletedAt)
      .filter(item => !query || (item.title + ' ' + item.description + ' ' + item.category).toLocaleLowerCase('id').includes(query))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(publicRecord);
  }

  async function getMedia(id) {
    const db = await openDatabase();
    const item = await requestResult(db.transaction('media', 'readonly').objectStore('media').get(String(id)));
    return item || null;
  }

  async function getMediaUrl(id) {
    const item = await getMedia(id);
    if (!item || item.deletedAt || !item.blob) return null;
    return URL.createObjectURL(item.blob);
  }

  async function moveToTrash(id) {
    const item = await getMedia(id);
    if (!item) throw new Error('Media tidak ditemukan.');
    item.deletedAt = new Date().toISOString();
    item.updatedAt = item.deletedAt;
    await transact('media', 'readwrite', store => store.put(item));
    await logEvent('media.trashed', { id: item.id });
    return publicRecord(item);
  }

  async function restoreMedia(id) {
    const item = await getMedia(id);
    if (!item) throw new Error('Media tidak ditemukan.');
    item.deletedAt = null;
    item.updatedAt = new Date().toISOString();
    await transact('media', 'readwrite', store => store.put(item));
    await logEvent('media.restored', { id: item.id });
    return publicRecord(item);
  }

  async function permanentlyDelete(id) {
    await transact('media', 'readwrite', store => store.delete(String(id)));
    await logEvent('media.purged', { id: String(id) });
    return true;
  }

  async function getEvents(limit = 50) {
    const db = await openDatabase();
    const all = await requestResult(db.transaction('events', 'readonly').objectStore('events').getAll());
    return all.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, Math.max(1, Number(limit) || 50));
  }

  async function setSetting(key, value) {
    await transact('settings', 'readwrite', store => store.put({ key: String(key), value }));
    return value;
  }

  async function getSetting(key, fallback = null) {
    const db = await openDatabase();
    const item = await requestResult(db.transaction('settings', 'readonly').objectStore('settings').get(String(key)));
    return item ? item.value : fallback;
  }

  function notify(message, type = 'info') {
    const detail = { message: String(message), type: ['success', 'warning', 'error', 'info'].includes(type) ? type : 'info' };
    emit('notification', detail);
    return detail;
  }

  async function status() {
    try {
      const db = await openDatabase();
      const media = await requestResult(db.transaction('media', 'readonly').objectStore('media').getAll());
      return { ready: true, database: DB_NAME, storage: 'IndexedDB lokal perangkat', mediaCount: media.filter(x => !x.deletedAt).length, trashedCount: media.filter(x => x.deletedAt).length, backendConnected: false };
    } catch (error) {
      return { ready: false, database: DB_NAME, error: error.message, backendConnected: false };
    }
  }

  window.AIREBERGallery = Object.freeze({
    open: openDatabase, status, saveMedia, listMedia, getMedia, getMediaUrl,
    moveToTrash, restoreMedia, permanentlyDelete, getEvents,
    setSetting, getSetting, validateMedia, notify
  });

  openDatabase().then(() => emit('ready', { database: DB_NAME })).catch(error => {
    console.warn('[AIREBER Gallery] Penyimpanan lokal belum siap:', error.message);
    emit('error', { message: error.message });
  });
})();
