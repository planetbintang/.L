(() => {
  "use strict";
  const byId = (id) => document.getElementById(id);
  const statusNode = byId("systemStatus");
  const resultNode = byId("resultArea");
  const logNode = byId("activityLog");
  const form = byId("systemForm");
  const systemNumber = 90;
  const systemName = "Asset Exporter";
  const kind = "export";
  const setStatus = (message, state = "info") => {
    if (statusNode) statusNode.textContent = message;
    if (resultNode) resultNode.dataset.state = state;
  };
  const showResult = (title, message, state = "info") => {
    if (!resultNode) return;
    resultNode.replaceChildren();
    const heading = document.createElement("h3");
    heading.textContent = title;
    const paragraph = document.createElement("p");
    paragraph.textContent = message;
    paragraph.dataset.state = state;
    resultNode.append(heading, paragraph);
  };
  const log = (message) => {
    if (!logNode) return;
    const item = document.createElement("li");
    item.textContent = new Date().toLocaleString("id-ID") + " — " + message;
    logNode.prepend(item);
  };
  const parseAssets = () => {
    const node = byId("assetInput");
    if (!node) return [];
    const value = JSON.parse(node.value || "[]");
    if (!Array.isArray(value)) throw new Error("Data aset harus berupa array JSON.");
    return value;
  };
  const downloadText = (name, content, type) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = name;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const safeCell = (value) => {
    const text = String(value ?? "");
    return /[",\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
  };
  const csvFromAssets = (assets) => {
    const columns = [...new Set(assets.flatMap((item) => Object.keys(item)))];
    return [columns.map(safeCell).join(","), ...assets.map((item) => columns.map((key) => safeCell(item[key])).join(","))].join("\n");
  };
  const validateAsset = (asset, index) => {
    if (!asset || typeof asset !== "object" || Array.isArray(asset)) throw new Error("Aset ke-" + (index + 1) + " bukan objek.");
    if (!asset.id && !asset.src && !asset.url) throw new Error("Aset ke-" + (index + 1) + " harus memiliki id atau alamat media.");
    return asset;
  };
  const bindBulkEditor = () => {
    const apply = byId("applyBulk");
    const validate = byId("validateAssets");
    if (validate) validate.addEventListener("click", () => {
      try { const assets = parseAssets(); assets.forEach(validateAsset); showResult("Validasi berhasil", assets.length + " aset valid.", "success"); setStatus("Data aset valid.", "success"); log("Validasi " + assets.length + " aset."); }
      catch (error) { showResult("Validasi gagal", error.message, "error"); setStatus(error.message, "error"); }
    });
    if (apply) apply.addEventListener("click", () => {
      try {
        const assets = parseAssets();
        assets.forEach(validateAsset);
        const field = byId("fieldName").value.trim();
        const value = byId("fieldValue").value;
        if (!field || !/^[a-zA-Z][a-zA-Z0-9_-]{0,63}$/.test(field)) throw new Error("Nama properti tidak valid.");
        const changed = assets.map((asset) => ({ ...asset, [field]: value }));
        byId("assetInput").value = JSON.stringify(changed, null, 2);
        showResult("Perubahan diterapkan", field + " diperbarui pada " + changed.length + " aset. Tinjau data sebelum menyimpan ke sistem induk.", "success");
        setStatus("Perubahan lokal siap ditinjau.", "success"); log("Bulk edit properti " + field + " pada " + changed.length + " aset.");
        window.dispatchEvent(new CustomEvent("pb:gallery:bulk-edited", { detail: { system: systemNumber, assets: changed } }));
      } catch (error) { showResult("Operasi dibatalkan", error.message, "error"); setStatus(error.message, "error"); }
    });
  };
  const bindExporter = () => {
    const exportButton = byId("exportAssets");
    const mediaButton = byId("downloadMedia");
    if (exportButton) exportButton.addEventListener("click", () => {
      try {
        const assets = parseAssets(); assets.forEach(validateAsset);
        const format = byId("exportFormat").value;
        const content = format === "csv" ? csvFromAssets(assets) : JSON.stringify(assets, null, 2);
        downloadText("planetbintang-galeri-assets." + format, content, format === "csv" ? "text/csv;charset=utf-8" : "application/json");
        showResult("Ekspor selesai", assets.length + " metadata aset diekspor sebagai " + format.toUpperCase() + ".", "success");
        setStatus("Berkas ekspor dibuat pada perangkat ini.", "success"); log("Ekspor " + assets.length + " aset sebagai " + format + ".");
      } catch (error) { showResult("Ekspor gagal", error.message, "error"); setStatus(error.message, "error"); }
    });
    if (mediaButton) mediaButton.addEventListener("click", async () => {
      try {
        const assets = parseAssets(); assets.forEach(validateAsset);
        const media = assets.filter((asset) => asset.src || asset.url);
        if (!media.length) throw new Error("Tidak ada alamat media yang dapat diunduh.");
        let completed = 0;
        for (const asset of media) {
          const response = await fetch(asset.src || asset.url, { credentials: "same-origin" });
          if (!response.ok) throw new Error("Unduhan gagal untuk " + (asset.id || asset.title || "aset"));
          const blob = await response.blob();
          const extension = (blob.type.split("/")[1] || "bin").replace(/[^a-z0-9]/gi, "");
          const objectUrl = URL.createObjectURL(blob);
          const anchor = document.createElement("a"); anchor.href = objectUrl; anchor.download = (asset.id || "asset-" + (completed + 1)) + "." + extension;
          document.body.append(anchor); anchor.click(); anchor.remove(); URL.revokeObjectURL(objectUrl); completed += 1;
        }
        showResult("Unduhan selesai", completed + " berkas media diproses.", "success"); setStatus("Unduhan selesai.", "success"); log("Unduh " + completed + " media.");
      } catch (error) { showResult("Unduhan tidak selesai", error.message, "error"); setStatus(error.message, "error"); }
    });
  };
  const bindAiGenerator = () => {
    const button = byId("generateAsset");
    if (!button) return;
    button.addEventListener("click", async () => {
      const prompt = byId("promptInput").value.trim();
      if (!prompt) { setStatus("Isi deskripsi terlebih dahulu.", "error"); showResult("Deskripsi diperlukan", "Masukkan instruksi sebelum mengirim permintaan.", "error"); return; }
      const config = window.PB_AIREFER_API || window.PB_GALERI_API_URL;
      const baseUrl = typeof config === "string" ? config : config && config.baseUrl;
      if (!baseUrl) { setStatus("Backend AIREFER belum dikonfigurasi.", "error"); showResult("Layanan belum terhubung", "Permintaan tidak dikirim. Konfigurasikan backend AIREFER pada sistem induk.", "error"); return; }
      button.disabled = true; setStatus("Mengirim permintaan ke backend AIREFER…");
      try {
        const response = await fetch(baseUrl.replace(/\/$/, "") + "/api/v1/ai/gallery/generate", {
          method: "POST", credentials: "include", headers: { "content-type": "application/json" },
          body: JSON.stringify({ system: systemName, systemNumber, kind, prompt, size: byId("outputSize").value })
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "Backend AIREFER menolak permintaan (" + response.status + ").");
        const assets = Array.isArray(data.assets) ? data.assets : (data.asset ? [data.asset] : []);
        if (!assets.length) throw new Error("Backend tidak mengembalikan aset hasil yang dapat diverifikasi.");
        showResult("Hasil AIREFER diterima", assets.length + " aset diterima. Periksa hasil dan simpan melalui alur penyimpanan GALERI.", "success");
        const list = document.createElement("ul");
        assets.forEach((asset) => {
          if (!asset.url && !asset.src) return;
          const item = document.createElement("li"); const link = document.createElement("a");
          link.href = asset.url || asset.src; link.target = "_blank"; link.rel = "noopener";
          link.textContent = asset.title || asset.filename || "Buka hasil"; item.append(link); list.append(item);
        });
        resultNode.append(list); setStatus("Backend mengembalikan hasil.", "success"); log("AIREFER mengembalikan " + assets.length + " aset.");
        window.dispatchEvent(new CustomEvent("pb:gallery:ai-generated", { detail: { system: systemNumber, assets } }));
      } catch (error) { showResult("Pembuatan gagal", error.message, "error"); setStatus(error.message, "error"); log("Permintaan AI gagal: " + error.message); }
      finally { button.disabled = false; }
    });
  };
  const bindCommon = () => {
    if (form) form.addEventListener("submit", (event) => event.preventDefault());
    const clear = byId("clearLog");
    if (clear) clear.addEventListener("click", () => { logNode.replaceChildren(); log("Riwayat sesi dibersihkan."); });
    window.addEventListener("pb:gallery:assets", (event) => {
      const assets = event.detail && event.detail.assets;
      const input = byId("assetInput");
      if (input && Array.isArray(assets)) input.value = JSON.stringify(assets, null, 2);
    });
  };
  const start = () => {
    bindCommon();
    if (kind === "bulk") bindBulkEditor();
    if (kind === "export") bindExporter();
    if (["image", "logo", "icon", "wallpaper"].includes(kind)) bindAiGenerator();
    setStatus("Antarmuka siap. Backend dan penyimpanan diperiksa saat operasi dijalankan.");
    log(systemName + " siap digunakan.");
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
