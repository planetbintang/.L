(() => {
  "use strict";
  const SYSTEM_ID = "009";
  const SYSTEM_NAME = "Audio Gallery";
  const STORAGE_KEY = "planetbintang.gallery.audio-gallery.v1";
  const $ = (selector) => document.querySelector(selector);
  const state = { items: [], query: "", category: "" };
  const grid = $("#galleryGrid");
  const search = $("#searchInput");
  const category = $("#categoryFilter");
  const status = $("#systemState");
  const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[char]);
  const makeId = () => "pb-009-" + Date.now().toString(36) + Math.random().toString(36).slice(2,7);
  function announce(message) { status.textContent = message; }
  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items)); announce("Perubahan tersimpan di perangkat"); }
    catch (error) { announce("Penyimpanan gagal: " + error.message); }
  }
  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      state.items = Array.isArray(parsed) ? parsed.filter(item => item && item.id && item.title) : [];
    } catch (error) { state.items = []; announce("Data lokal tidak valid; katalog kosong dimuat"); }
  }
  function filteredItems() {
    const q = state.query.trim().toLocaleLowerCase("id");
    return state.items.filter(item => {
      const haystack = [item.title,item.description,item.category,...(item.tags || [])].join(" ").toLocaleLowerCase("id");
      return (!q || haystack.includes(q)) && (!state.category || item.category === state.category);
    });
  }
  function renderCategories() {
    const selected = state.category;
    const values = [...new Set(state.items.map(item => item.category || "umum"))].sort();
    category.innerHTML = '<option value="">Semua kategori</option>' + values.map(value =>
      '<option value="' + escapeHTML(value) + '">' + escapeHTML(value) + '</option>').join("");
    category.value = values.includes(selected) ? selected : "";
    state.category = category.value;
  }
  function render() {
    renderCategories();
    const visible = filteredItems();
    grid.innerHTML = visible.map(item => `
      <article class="gallery-card" data-id="${escapeHTML(item.id)}">
        <p class="eyebrow">${escapeHTML(item.category || "umum")}</p>
        <h3>${escapeHTML(item.title)}</h3>
        <p>${escapeHTML(item.description || "Tidak ada deskripsi.")}</p>
        <p class="card-meta">${escapeHTML((item.tags || []).join(" • "))}</p>
        <div class="card-actions">
          <button type="button" data-action="detail" data-id="${escapeHTML(item.id)}">Detail</button>
          <button type="button" class="secondary" data-action="delete" data-id="${escapeHTML(item.id)}">Hapus</button>
        </div>
      </article>`).join("");
    $("#totalCount").textContent = state.items.length;
    $("#visibleCount").textContent = visible.length;
    $("#categoryCount").textContent = new Set(state.items.map(item => item.category || "umum")).size;
    $("#emptyState").hidden = visible.length !== 0;
  }
  function addItem(data) {
    const item = { id: makeId(), title: String(data.title || "Koleksi baru"), description: String(data.description || ""), category: String(data.category || "umum"), tags: Array.isArray(data.tags) ? data.tags : [], createdAt: new Date().toISOString(), visibility: "private" };
    state.items.unshift(item); save(); render(); return item;
  }
  function showDetail(id) {
    const item = state.items.find(entry => entry.id === id);
    if (!item) return;
    $("#detailTitle").textContent = item.title;
    $("#detailDescription").textContent = item.description || "Tidak ada deskripsi.";
    $("#detailMetadata").textContent = JSON.stringify(item, null, 2);
    $("#detailDialog").showModal();
  }
  function removeItem(id) {
    const before = state.items.length;
    state.items = state.items.filter(item => item.id !== id);
    if (state.items.length !== before) { save(); render(); announce("Koleksi dihapus"); }
  }
  function exportData() {
    const blob = new Blob([JSON.stringify({ system: SYSTEM_ID, exportedAt: new Date().toISOString(), items: state.items }, null, 2)], {type:"application/json"});
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a"); link.href = url; link.download = SYSTEM_ID + "-catalog.json"; link.click();
    URL.revokeObjectURL(url); announce("Ekspor katalog dibuat");
  }
  async function importData(file) {
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      const rows = Array.isArray(data) ? data : data.items;
      if (!Array.isArray(rows)) throw new Error("Format harus berupa array atau objek dengan properti items");
      rows.forEach(row => { if (row && row.title) addItem(row); });
      announce("Impor selesai: " + rows.length + " baris diperiksa");
    } catch (error) { announce("Impor ditolak: " + error.message); }
  }
  $("#addSample").addEventListener("click", () => addItem({title:SYSTEM_NAME + " — contoh koleksi",description:"Entri contoh yang dapat diubah melalui alur impor/ekspor.",category:"contoh",tags:[SYSTEM_ID,"planetbintang"]}));
  $("#exportData").addEventListener("click", exportData);
  search.addEventListener("input", event => { state.query = event.target.value; render(); });
  category.addEventListener("change", event => { state.category = event.target.value; render(); });
  $("#importData").addEventListener("change", event => { importData(event.target.files[0]); event.target.value = ""; });
  grid.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    if (button.dataset.action === "detail") showDetail(button.dataset.id);
    if (button.dataset.action === "delete" && confirm("Hapus koleksi ini dari penyimpanan lokal?")) removeItem(button.dataset.id);
  });
  window.addEventListener("storage", event => { if (event.key === STORAGE_KEY) { load(); render(); } });
  load(); render(); announce(SYSTEM_NAME + " aktif");
  window.PlanetBintangGallery = { addItem, exportData, getItems:() => structuredClone(state.items), system:SYSTEM_ID };
})();
// Extension point 1: validate imported metadata and keep private assets unpublished.
// Extension point 2: validate imported metadata and keep private assets unpublished.
// Extension point 3: validate imported metadata and keep private assets unpublished.
// Extension point 4: validate imported metadata and keep private assets unpublished.
// Extension point 5: validate imported metadata and keep private assets unpublished.
// Extension point 6: validate imported metadata and keep private assets unpublished.
// Extension point 7: validate imported metadata and keep private assets unpublished.
// Extension point 8: validate imported metadata and keep private assets unpublished.
// Extension point 9: validate imported metadata and keep private assets unpublished.
// Extension point 10: validate imported metadata and keep private assets unpublished.
// Extension point 11: validate imported metadata and keep private assets unpublished.
// Extension point 12: validate imported metadata and keep private assets unpublished.
// Extension point 13: validate imported metadata and keep private assets unpublished.
// Extension point 14: validate imported metadata and keep private assets unpublished.
// Extension point 15: validate imported metadata and keep private assets unpublished.
// Extension point 16: validate imported metadata and keep private assets unpublished.
