/* RILEMANAJER browser client: GitHub Pages-safe, no secrets in the browser. */
(() => {
  'use strict';
  const meta = document.querySelector('meta[name="reic-api-base"]');
  const configuredBase = (window.REIC_API_BASE || meta?.content || '').trim();
  const base = configuredBase.replace(/\/+$/, '');
  const state = { configured: Boolean(base), connected: false, capacity: null, namespaces: [], error: null };
  let refreshPromise = null;

  async function request(path) {
    if (!base) throw new Error('Backend RILEMANAJER belum dikonfigurasi.');
    const response = await fetch(base + path, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      credentials: 'same-origin',
      cache: 'no-store'
    });
    if (!response.ok) throw new Error('Backend HTTP ' + response.status);
    return response.json();
  }

  async function refresh() {
    if (refreshPromise) return refreshPromise;
    refreshPromise = (async () => {
    if (!base) {
      state.error = 'Backend belum dikonfigurasi; mode GitHub Pages hanya menampilkan data repositori publik.';
      publish();
      return state;
    }
    try {
      const [capacity, namespaces] = await Promise.all([
        request('/api/v1/storage/capacity'),
        request('/api/v1/storage/namespaces')
      ]);
      state.capacity = capacity;
      state.namespaces = Array.isArray(namespaces) ? namespaces : (namespaces.namespaces || []);
      state.connected = true;
      state.error = null;
    } catch (error) {
      state.connected = false;
      state.error = error.message;
    }
    publish();
    return state;
    })();
    try {
      return await refreshPromise;
    } finally {
      refreshPromise = null;
    }
  }

  function publish() {
    const target = document.querySelector('[data-rilemanajer-capacity]');
    if (!target) return;
    target.textContent = state.connected
      ? 'RILEMANAJER TERHUBUNG · ' + formatCapacity(state.capacity)
      : 'PENYIMPANAN SERVER · ' + state.error;
    target.dataset.state = state.connected ? 'connected' : 'unavailable';
    document.dispatchEvent(new CustomEvent('reic:storage-status', { detail: { ...state } }));
  }

  function formatCapacity(data) {
    if (!data || typeof data !== 'object') return 'kapasitas tersedia';
    const free = Number(data.freeBytes ?? data.free_bytes);
    const total = Number(data.totalBytes ?? data.total_bytes);
    if (!Number.isFinite(free) || !Number.isFinite(total) || total <= 0) return 'kapasitas terukur tersedia';
    const gb = value => (value / 1073741824).toFixed(2) + ' GB';
    return gb(free) + ' bebas / ' + gb(total) + ' total';
  }

  function findMountTarget() {
    return document.querySelector('#file-window .file-main')
      || document.querySelector('[role="dialog"][aria-label="File Manager"] .reic-app-content')
      || document.querySelector('.reic-app-window[aria-label="File Manager"] .reic-github');
  }

  function mount() {
    const main = findMountTarget();
    if (!main || main.querySelector('[data-rilemanajer-capacity]')) return false;
    const status = document.createElement('div');
    status.className = 'rilemanajer-capacity-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.dataset.rilemanajerCapacity = '';
    status.textContent = 'Memeriksa koneksi penyimpanan…';
    main.append(status);
    publish();
    refresh();
    return true;
  }

  window.REICStorageClient = Object.freeze({ refresh, mount, getState: () => ({ ...state }) });

  const start = () => {
    mount();
    const observer = new MutationObserver(() => mount());
    observer.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('unload', () => observer.disconnect(), { once: true });
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();