(() => {
"use strict";
const byId = (id) => document.getElementById(id);
const state = { assets: [], query: "", category: "all", sort: "newest", runtime: null };
const allowedTypes = new Set(["image/jpeg","image/png","image/webp","image/avif","image/gif","image/svg+xml"]);
const escapeText = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[char]));
const normalize = (value) => String(value ?? "").normalize("NFKC").toLocaleLowerCase("id-ID").trim();
function validateAsset(asset) {
  if (!asset || typeof asset !== "object") return false;
  if (typeof asset.id !== "string" || !asset.id.trim()) return false;
  if (typeof asset.title !== "string" || !asset.title.trim()) return false;
  if (typeof asset.src !== "string" || !/^\.\.?\//.test(asset.src)) return false;
  if (asset.mimeType && !allowedTypes.has(asset.mimeType)) return false;
  return true;
}
function safeAsset(asset) {
  return { id: asset.id, title: asset.title, description: asset.description || "",
    category: asset.category || "other", src: asset.src, mimeType: asset.mimeType || "",
    tags: Array.isArray(asset.tags) ? asset.tags.filter((tag) => typeof tag === "string").slice(0,20) : [],
    createdAt: asset.createdAt || "" };
}
function visibleAssets() {
  const query = normalize(state.query);
  const result = state.assets.filter((asset) => {
    const matchesText = !query || normalize([asset.title,asset.description,...asset.tags].join(" ")).includes(query);
    const matchesCategory = state.category === "all" || asset.category === state.category;
    return matchesText && matchesCategory;
  });
  result.sort((a,b) => state.sort === "title" ? a.title.localeCompare(b.title,"id") :
    state.sort === "oldest" ? String(a.createdAt).localeCompare(String(b.createdAt)) :
    String(b.createdAt).localeCompare(String(a.createdAt)));
  return result;
}
function render() {
  const grid = byId("galleryGrid");
  const assets = visibleAssets();
  grid.replaceChildren();
  assets.forEach((asset) => {
    const card = document.createElement("article");
    card.className = "asset-card";
    const image = document.createElement("img");
    image.src = asset.src; image.alt = asset.altText || asset.title; image.loading = "lazy";
    image.decoding = "async";
    image.addEventListener("error", () => { image.alt = "Pratinjau tidak tersedia: " + asset.title; image.removeAttribute("src"); }, { once:true });
    const copy = document.createElement("div"); copy.className = "asset-copy";
    const title = document.createElement("h3"); title.textContent = asset.title;
    const description = document.createElement("p"); description.textContent = asset.description;
    const tags = document.createElement("div"); tags.className = "asset-tags";
    asset.tags.forEach((tag) => { const node = document.createElement("span"); node.textContent = tag; tags.append(node); });
    const open = document.createElement("button"); open.className = "asset-open"; open.type = "button"; open.textContent = "Lihat pratinjau";
    open.addEventListener("click", () => showPreview(asset));
    copy.append(title,description,tags,open); card.append(image,copy); grid.append(card);
  });
  byId("resultCount").textContent = assets.length + " foto ditemukan";
  byId("emptyState").hidden = assets.length !== 0;
  grid.setAttribute("aria-busy","false");
}
function showPreview(asset) {
  const dialog = byId("previewDialog");
  byId("previewImage").src = asset.src;
  byId("previewImage").alt = asset.altText || asset.title;
  byId("previewTitle").textContent = asset.title;
  byId("previewDescription").textContent = asset.description;
  if (typeof dialog.showModal === "function") dialog.showModal();
}
async function loadRegistry() {
  const registryUrl = "./public.ea";
  const response = await fetch(registryUrl, { credentials:"same-origin", cache:"no-cache" });
  if (!response.ok) throw new Error("Registry publik tidak dapat dimuat (" + response.status + ")");
  const registry = await response.json();
  const candidates = Array.isArray(registry.assets) ? registry.assets : [];
  state.assets = candidates.filter(validateAsset).map(safeAsset);
  render();
}
function connectControls() {
  byId("searchInput").addEventListener("input", (event) => { state.query = event.target.value; render(); });
  byId("categoryFilter").addEventListener("change", (event) => { state.category = event.target.value; render(); });
  byId("sortFilter").addEventListener("change", (event) => { state.sort = event.target.value; render(); });
  byId("refreshButton").addEventListener("click", () => loadRegistry().catch(showError));
  byId("closePreview").addEventListener("click", () => byId("previewDialog").close());
  byId("previewDialog").addEventListener("click", (event) => { if (event.target === byId("previewDialog")) byId("previewDialog").close(); });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape" && byId("previewDialog").open) byId("previewDialog").close(); });
}
function showError(error) {
  byId("runtimeStatus").textContent = "Status: " + (error?.message || "Terjadi kesalahan saat memuat modul.");
  byId("runtimeStatus").setAttribute("data-state","error");
  byId("galleryGrid").setAttribute("aria-busy","false");
}
async function start() {
  connectControls();
  try {
    state.runtime = await window.PBExtensionRuntime?.inspect?.();
    byId("runtimeStatus").textContent = state.runtime?.message || "Runtime inti aktif; layanan penyimpanan server belum dihubungkan.";
    await loadRegistry();
  } catch (error) { showError(error); }
}
document.addEventListener("DOMContentLoaded", start, { once:true });
})();
function getSafeAssetLabel(asset) {
  const title = String(asset?.title || "Aset tanpa judul").trim();
  return title.slice(0,180);
}
function getAssetCountByCategory(assets) {
  return assets.reduce((result,asset) => {
    const category = normalizeCategory(asset.category);
    result[category] = (result[category] || 0) + 1;
    return result;
  },{});
}
window.PBPhotoGalleryHelpers = Object.freeze({getSafeAssetLabel,getAssetCountByCategory});
