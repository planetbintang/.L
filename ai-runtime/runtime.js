(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const KEY = "planetbintang.ai-runtime.draft.v1";
  const editor = $("scriptEditor"), name = $("scriptName"), saveState = $("saveState");
  const initial = { name: name.value, code: editor.value };
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (saved && typeof saved.code === "string") { name.value = saved.name || initial.name; editor.value = saved.code; saveState.textContent = "Draft lokal dimuat"; }
  } catch {}
  $("saveDraft").addEventListener("click", () => {
    try { localStorage.setItem(KEY, JSON.stringify({name:name.value,code:editor.value,updatedAt:new Date().toISOString()})); saveState.textContent = "Tersimpan di browser"; }
    catch { saveState.textContent = "Gagal menyimpan"; }
  });
  $("downloadScript").addEventListener("click", () => {
    const blob = new Blob([editor.value], {type:"text/x-python;charset=utf-8"});
    const url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = (name.value || "script.py").replace(/[^a-zA-Z0-9_.-]/g,"_");
    a.click(); URL.revokeObjectURL(url);
  });
  async function refresh() {
    $("runStatus").textContent = "Memuat…";
    try {
      const res = await fetch("https://api.github.com/repos/planetbintang/.L/actions/workflows/ai-runtime.yml/runs?branch=io&per_page=1", {headers:{Accept:"application/vnd.github+json"}});
      if (!res.ok) throw new Error("GitHub API HTTP " + res.status);
      const data = await res.json(), run = data.workflow_runs && data.workflow_runs[0];
      if (!run) { $("runStatus").textContent = "Belum ada run"; $("runConclusion").textContent = "—"; $("runTime").textContent = "—"; $("runMessage").textContent = "Buka GitHub Actions dan jalankan workflow secara manual."; return; }
      $("runStatus").textContent = run.status || "unknown";
      $("runConclusion").textContent = run.conclusion || "berjalan";
      $("runTime").textContent = run.updated_at ? new Date(run.updated_at).toLocaleString("id-ID") : "—";
      $("runLink").href = run.html_url;
      $("runMessage").textContent = "Run #" + run.run_number + " · " + (run.name || "AI Script Runtime") + ". Buka detail run untuk melihat ringkasan model dan artifact output.";
    } catch (err) {
      $("runStatus").textContent = "Tidak tersedia";
      $("runConclusion").textContent = "—";
      $("runMessage").textContent = "Status tidak dapat dibaca: " + err.message;
    }
  }
  $("refreshStatus").addEventListener("click", refresh);
  refresh();
})();