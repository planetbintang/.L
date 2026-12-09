/* PlanetBintang Gallery System 67 — 3D Animation */
(() => {
  'use strict';
  const SYSTEM = Object.freeze({ id: 67, name: "3D Animation", kind: "animasi 3D" });
  const ACCEPTED = new Set(["glb","gltf","obj","fbx","mp4"]);
  const MAX_BYTES = 250 * 1024 * 1024;
  const state = { assets: [], query: '', format: '', nextId: 1 };
  const byId = (id) => document.getElementById(id);
  const elements = { grid: byId('asset-grid'), count: byId('asset-count'), empty: byId('empty-state'), search: byId('search'), filter: byId('type-filter'), file: byId('file-input'), status: byId('upload-status'), clear: byId('clear-filter'), dialog: byId('preview-dialog'), preview: byId('preview-content'), close: byId('close-preview') };
  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes < 0) return 'Ukuran tidak diketahui';
    if (bytes < 1024) return bytes + ' B';
    const units = ['KB', 'MB', 'GB']; let value = bytes / 1024; let index = 0;
    while (value >= 1024 && index < units.length - 1) { value /= 1024; index += 1; }
    return value.toFixed(1) + ' ' + units[index];
  }
  function getExtension(name) { const parts = String(name).toLowerCase().split('.'); return parts.length > 1 ? parts.pop() : ''; }
  function isAccepted(file) { return ACCEPTED.has(getExtension(file.name)); }
  function matches(asset) {
    const text = (asset.name + ' ' + asset.type).toLowerCase();
    const queryMatch = !state.query || text.includes(state.query);
    const formatMatch = !state.format || asset.extension === state.format;
    return queryMatch && formatMatch;
  }
  function createCard(asset) {
    const card = document.createElement('article'); card.className = 'asset-card';
    const thumb = document.createElement('div'); thumb.className = 'asset-thumb'; thumb.textContent = asset.extension.toUpperCase();
    const info = document.createElement('div'); info.className = 'asset-info';
    const title = document.createElement('h3'); title.textContent = asset.name;
    const meta = document.createElement('p'); meta.textContent = asset.extension.toUpperCase() + ' · ' + formatBytes(asset.size);
    const actions = document.createElement('div'); actions.className = 'asset-actions';
    const preview = document.createElement('button'); preview.type = 'button'; preview.textContent = 'Pratinjau'; preview.addEventListener('click', () => openPreview(asset.id));
    const remove = document.createElement('button'); remove.type = 'button'; remove.textContent = 'Hapus'; remove.addEventListener('click', () => removeAsset(asset.id));
    actions.append(preview, remove); info.append(title, meta, actions); card.append(thumb, info); return card;
  }
  function render() {
    const visible = state.assets.filter(matches); elements.grid.replaceChildren();
    visible.forEach(asset => elements.grid.append(createCard(asset)));
    elements.count.textContent = visible.length + ' dari ' + state.assets.length + ' aset';
    elements.empty.hidden = visible.length !== 0;
  }
  function announce(message) { elements.status.textContent = message; }
  function addFile(file) {
    const extension = getExtension(file.name);
    if (!isAccepted(file)) return { ok: false, message: file.name + ': format .' + extension + ' tidak didukung.' };
    if (file.size > MAX_BYTES) return { ok: false, message: file.name + ': ukuran melebihi 250 MB.' };
    const duplicate = state.assets.some(item => item.name === file.name && item.size === file.size);
    if (duplicate) return { ok: false, message: file.name + ': berkas duplikat pada sesi ini.' };
    const asset = { id: state.nextId++, name: file.name, size: file.size, type: file.type || 'application/octet-stream', extension, file, addedAt: new Date().toISOString() };
    state.assets.push(asset); return { ok: true, asset };
  }
  function handleFiles(fileList) {
    const files = Array.from(fileList || []); if (!files.length) return;
    const messages = []; let accepted = 0;
    files.forEach(file => { const result = addFile(file); if (result.ok) accepted += 1; else messages.push(result.message); });
    render(); announce(accepted + ' berkas diterima. ' + (messages.join(' ') || 'Validasi berhasil.'));
  }
  function removeAsset(id) { state.assets = state.assets.filter(asset => asset.id !== id); render(); announce('Aset dihapus dari daftar sesi.'); }
  function openPreview(id) {
    const asset = state.assets.find(item => item.id === id); if (!asset) return;
    elements.preview.replaceChildren(); const heading = document.createElement('h2'); heading.textContent = asset.name;
    const details = document.createElement('p'); details.textContent = asset.extension.toUpperCase() + ' · ' + formatBytes(asset.size);
    elements.preview.append(heading, details);
    if (asset.file.type.startsWith('image/')) { const image = document.createElement('img'); image.className = 'preview-media'; image.alt = asset.name; image.src = URL.createObjectURL(asset.file); elements.preview.append(image); }
    else if (asset.file.type.startsWith('video/')) { const video = document.createElement('video'); video.className = 'preview-media'; video.controls = true; video.src = URL.createObjectURL(asset.file); elements.preview.append(video); }
    else if (asset.file.type.startsWith('audio/')) { const audio = document.createElement('audio'); audio.controls = true; audio.src = URL.createObjectURL(asset.file); elements.preview.append(audio); }
    else { const note = document.createElement('p'); note.textContent = 'Pratinjau khusus format ini belum tersedia pada browser. Metadata berkas tetap dapat diperiksa.'; elements.preview.append(note); }
    if (typeof elements.dialog.showModal === 'function') elements.dialog.showModal();
  }
  function clearFilters() { state.query = ''; state.format = ''; elements.search.value = ''; elements.filter.value = ''; render(); }
  function connectStorageAdapter() {
    /* Adapter AIREFER dapat dipasang melalui window.AIREFERGalleryAdapter. */
    const adapter = window.AIREFERGalleryAdapter;
    if (!adapter || typeof adapter.saveAsset !== 'function') return false;
    return true;
  }
  async function persistAsset(asset) {
    const adapter = window.AIREFERGalleryAdapter;
    if (!adapter || typeof adapter.saveAsset !== 'function') return { stored: false, reason: 'Adapter AIREFER belum dikonfigurasi.' };
    try { await adapter.saveAsset({ system: SYSTEM, id: asset.id, name: asset.name, size: asset.size, type: asset.type, addedAt: asset.addedAt, file: asset.file }); return { stored: true }; }
    catch (error) { return { stored: false, reason: error && error.message ? error.message : 'Penyimpanan gagal.' }; }
  }
  elements.search.addEventListener('input', event => { state.query = event.target.value.trim().toLowerCase(); render(); });
  elements.filter.addEventListener('change', event => { state.format = event.target.value; render(); });
  elements.clear.addEventListener('click', clearFilters);
  elements.file.addEventListener('change', event => { handleFiles(event.target.files); event.target.value = ''; });
  elements.close.addEventListener('click', () => elements.dialog.close());
  elements.dialog.addEventListener('click', event => { if (event.target === elements.dialog) elements.dialog.close(); });
  window.addEventListener('dragover', event => { if (event.dataTransfer && event.dataTransfer.types.includes('Files')) event.preventDefault(); });
  window.addEventListener('drop', event => { if (event.dataTransfer && event.dataTransfer.files.length) { event.preventDefault(); handleFiles(event.dataTransfer.files); } });
  window.PlanetBintangGallery = Object.freeze({ system: SYSTEM, getAssets: () => state.assets.map(({file, ...meta}) => meta), clearFilters, validate: file => ({ accepted: isAccepted(file), maxBytes: MAX_BYTES }) });
  render(); connectStorageAdapter();
})();