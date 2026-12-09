/* Mesin interaksi GALERI 008; penyimpanan browser lokal dengan format AIREBER. */
const STORAGE_KEY = "planetbintang.gallery.008.aireber";
const form = document.querySelector("#add-form");
const titleInput = document.querySelector("#item-title");
const urlInput = document.querySelector("#item-url");
const noteInput = document.querySelector("#item-note");
const searchInput = document.querySelector("#search-input");
const sortSelect = document.querySelector("#sort-select");
const favoritesOnly = document.querySelector("#favorites-only");
const grid = document.querySelector("#gallery-grid");
const emptyState = document.querySelector("#empty-state");
const countLabel = document.querySelector("#item-count");
const storageStatus = document.querySelector("#storage-status");
let records = loadRecords();
function loadRecords() {
  try { const raw = localStorage.getItem(STORAGE_KEY); const parsed = raw ? JSON.parse(raw) : []; return Array.isArray(parsed) ? parsed : []; }
  catch (error) { console.warn("AIREBER local storage unavailable", error); return []; }
}
function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(records)); storageStatus.textContent = "Data tersimpan pada perangkat"; }
  catch (error) { storageStatus.textContent = "Penyimpanan penuh atau tidak tersedia"; console.error(error); }
  render();
}
function safeText(value) { return String(value ?? "").trim(); }
function createId() { return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`; }
function makeButton(label, className, handler) {
  const button = document.createElement("button"); button.type = "button"; button.textContent = label; button.className = className; button.addEventListener("click", handler); return button;
}
function makeCard(record) {
  const card = document.createElement("article"); card.className = "gallery-card";
  if (record.url) { const image = document.createElement("img"); image.src = record.url; image.alt = record.title; image.loading = "lazy"; image.referrerPolicy = "no-referrer"; card.append(image); }
  const body = document.createElement("div"); body.className = "card-body";
  const heading = document.createElement("h2"); heading.textContent = record.title; body.append(heading);
  const note = document.createElement("p"); note.textContent = record.note || "Tidak ada keterangan."; body.append(note);
  const actions = document.createElement("div"); actions.className = "card-actions";
  actions.append(makeButton(record.favorite ? "★ Favorit" : "☆ Favorit", "favorite", () => toggleFavorite(record.id)));
  actions.append(makeButton("Hapus", "danger", () => removeRecord(record.id)));
  body.append(actions); card.append(body); return card;
}
function visibleRecords() {
  const query = safeText(searchInput.value).toLocaleLowerCase();
  let result = records.filter(item => `${item.title} ${item.note}`.toLocaleLowerCase().includes(query));
  if (favoritesOnly.checked) result = result.filter(item => item.favorite);
  if (sortSelect.value === "title") result.sort((a,b) => a.title.localeCompare(b.title));
  if (sortSelect.value === "oldest") result.sort((a,b) => a.createdAt.localeCompare(b.createdAt));
  if (sortSelect.value === "newest") result.sort((a,b) => b.createdAt.localeCompare(a.createdAt));
  return result;
}
function render() {
  grid.replaceChildren(); const visible = visibleRecords();
  visible.forEach(item => grid.append(makeCard(item)));
  countLabel.textContent = `${visible.length} dari ${records.length} item`;
  emptyState.hidden = visible.length > 0;
}
function addRecord(event) {
  event.preventDefault(); const title = safeText(titleInput.value); const url = safeText(urlInput.value);
  if (!title) { titleInput.focus(); return; }
  if (url) { try { const parsed = new URL(url); if (!["http:","https:"].includes(parsed.protocol)) throw new Error("URL harus HTTP atau HTTPS"); } catch { urlInput.setCustomValidity("Masukkan URL gambar yang valid."); urlInput.reportValidity(); return; } }
  urlInput.setCustomValidity("");
  records.unshift({ id: createId(), title, url, note: safeText(noteInput.value), favorite: false, createdAt: new Date().toISOString() });
  form.reset(); persist(); titleInput.focus();
}
function removeRecord(id) { records = records.filter(item => item.id !== id); persist(); }
function toggleFavorite(id) { records = records.map(item => item.id === id ? { ...item, favorite: !item.favorite } : item); persist(); }
form.addEventListener("submit", addRecord);
searchInput.addEventListener("input", render);
sortSelect.addEventListener("change", render);
favoritesOnly.addEventListener("change", render);
window.addEventListener("storage", event => { if (event.key === STORAGE_KEY) { records = loadRecords(); render(); } });
render();
// GALERI 008: titik ekstensi dan pemeliharaan sistem 71.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 72.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 73.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 74.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 75.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 76.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 77.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 78.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 79.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 80.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 81.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 82.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 83.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 84.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 85.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 86.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 87.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 88.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 89.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 90.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 91.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 92.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 93.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 94.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 95.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 96.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 97.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 98.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 99.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 100.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 101.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 102.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 103.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 104.
// GALERI 008: titik ekstensi dan pemeliharaan sistem 105.
