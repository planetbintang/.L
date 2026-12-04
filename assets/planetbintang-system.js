/* PLANETBINTANG Universal Component Runtime v1.0
 * Komponen perangkat, web, aplikasi, proses, dan penyimpanan.
 * Tidak mengganti kode halaman lama; runtime menambahkan panel secara progresif.
 */
(() => {
  "use strict";
  if (window.__PB_SYSTEM_RUNTIME__) return;
  window.__PB_SYSTEM_RUNTIME__ = true;
  const style = document.createElement("style");
  style.textContent = `
    .pb-system{--pb-blue:#0981d1;--pb-ink:#172b3b;--pb-muted:#607587;--pb-line:#d9e3eb;color:var(--pb-ink);font:14px/1.5 system-ui,sans-serif;margin:28px auto;padding:18px;max-width:1200px;background:#f5f9fc;border:1px solid var(--pb-line);border-radius:12px}
    .pb-system *{box-sizing:border-box}.pb-system h2,.pb-system h3{margin:0 0 10px;color:var(--pb-ink)}.pb-system p{margin:4px 0;color:var(--pb-muted)}
    .pb-sys-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:16px}
    .pb-sys-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}
    .pb-sys-card{background:#fff;border:1px solid var(--pb-line);border-radius:10px;padding:14px;min-width:0}
    .pb-sys-value{font-size:22px;font-weight:750;letter-spacing:-.03em;color:var(--pb-blue)}
    .pb-sys-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
    .pb-sys-btn{border:1px solid #0874bc;background:var(--pb-blue);color:#fff;border-radius:7px;padding:8px 12px;font:600 13px system-ui;cursor:pointer}
    .pb-sys-btn.secondary{background:#fff;color:#17618e;border-color:#b9d2e3}.pb-sys-btn:focus-visible{outline:3px solid #91cfff;outline-offset:2px}
    .pb-sys-list{padding-left:18px;margin:8px 0}.pb-sys-pill{display:inline-block;border:1px solid #c9dce9;border-radius:20px;padding:2px 8px;color:#31566f;font-size:11px}
    .pb-sys-log{max-height:130px;overflow:auto;background:#102536;color:#e7f3fc;padding:10px;border-radius:8px;font:12px/1.6 ui-monospace,monospace;white-space:pre-wrap}
    @media(max-width:560px){.pb-system{margin:16px 8px;padding:12px}.pb-sys-head{align-items:flex-start}}
  `;
  document.head.append(style);
  const root = document.createElement("section");
  root.className = "pb-system";
  root.id = "planetbintang-system";
  root.setAttribute("aria-label","Pusat Sistem PlanetBintang");
  root.innerHTML = `
    <div class="pb-sys-head"><div><span class="pb-sys-pill">PLANETBINTANG · SISTEM TERPADU</span><h2>Pusat Komponen & Operasi</h2><p>Perangkat · Web · Aplikasi · Proses · Penyimpanan</p></div><span class="pb-sys-pill" id="pb-runtime-state">Runtime aktif</span></div>
    <div class="pb-sys-grid">
      <article class="pb-sys-card"><h3>Perangkat</h3><div class="pb-sys-value" id="pb-device">Mendeteksi…</div><p id="pb-platform">Informasi platform</p></article>
      <article class="pb-sys-card"><h3>Lingkungan Web</h3><div class="pb-sys-value" id="pb-web">Web</div><p id="pb-web-detail">Browser dan dukungan fitur</p></article>
      <article class="pb-sys-card"><h3>Aplikasi</h3><div class="pb-sys-value" id="pb-app-count">0</div><p>Aplikasi terdaftar pada halaman</p></article>
      <article class="pb-sys-card"><h3>Proses</h3><div class="pb-sys-value" id="pb-process-count">1</div><p id="pb-process-detail">Runtime halaman berjalan</p></article>
      <article class="pb-sys-card"><h3>Penyimpanan</h3><div class="pb-sys-value" id="pb-storage">Siap</div><p id="pb-storage-detail">Penyimpanan lokal browser</p></article>
    </div>
    <div class="pb-sys-grid" style="margin-top:12px">
      <article class="pb-sys-card"><h3>Komponen UI</h3><p>Tombol, kartu, status, dan panel sistem yang dapat dipakai ulang.</p><div class="pb-sys-actions"><button class="pb-sys-btn" id="pb-demo-button">Uji komponen</button><button class="pb-sys-btn secondary" id="pb-refresh">Perbarui status</button></div></article>
      <article class="pb-sys-card"><h3>Manajer Proses</h3><p id="pb-process-status">Proses utama berjalan.</p><div class="pb-sys-actions"><button class="pb-sys-btn secondary" id="pb-start-task">Jalankan tugas</button><button class="pb-sys-btn secondary" id="pb-stop-task">Hentikan tugas</button></div></article>
      <article class="pb-sys-card"><h3>Penyimpanan Data</h3><p>Uji tulis dan baca data lokal pada origin situs ini.</p><div class="pb-sys-actions"><button class="pb-sys-btn secondary" id="pb-save">Simpan uji</button><button class="pb-sys-btn secondary" id="pb-read">Baca data</button></div></article>
    </div>
    <div style="margin-top:12px"><h3>Catatan operasi</h3><div class="pb-sys-log" id="pb-log" role="log" aria-live="polite">[PB] Runtime komponen berhasil dimuat.</div></div>
  `;
  const host = document.querySelector("main") || document.body;
  host.append(root);
  const $ = id => root.querySelector("#" + id);
  const log = message => { const box=$("pb-log"); box.textContent += "\n[PB] " + message; box.scrollTop=box.scrollHeight; };
  const ua = navigator.userAgent || "";
  $("pb-device").textContent = /Android|iPhone|iPad|Mobile/i.test(ua) ? "Seluler" : /Windows|Macintosh|Linux/i.test(ua) ? "Desktop" : "Perangkat";
  $("pb-platform").textContent = (navigator.platform || "Platform web") + " · " + (navigator.language || "id");
  $("pb-web-detail").textContent = (location.protocol === "https:" ? "HTTPS aman" : "Koneksi non-HTTPS") + " · " + (("serviceWorker" in navigator) ? "Service Worker tersedia" : "Mode browser");
  const apps = [...document.querySelectorAll("a[href],button")].filter(el => !root.contains(el));
  $("pb-app-count").textContent = String(apps.length);
  const processes = new Map([["runtime",{name:"Runtime halaman",state:"berjalan"}]]);
  const updateProcesses = () => { $("pb-process-count").textContent=String([...processes.values()].filter(p=>p.state==="berjalan").length); $("pb-process-detail").textContent=[...processes.values()].map(p=>p.name+": "+p.state).join(" · "); };
  const storage = {
    async set(key,value){const data=JSON.stringify({value,updatedAt:new Date().toISOString()});localStorage.setItem("pb-system:"+key,data);return true;},
    async get(key){const raw=localStorage.getItem("pb-system:"+key);return raw?JSON.parse(raw):null;}
  };
  $("pb-storage-detail").textContent = "localStorage tersedia: " + (typeof localStorage !== "undefined" ? "ya" : "tidak");
  $("pb-demo-button").addEventListener("click",()=>{log("Komponen tombol dan event berhasil diuji.");$("pb-runtime-state").textContent="Komponen teruji";});
  $("pb-refresh").addEventListener("click",()=>{ $("pb-app-count").textContent=String([...document.querySelectorAll("a[href],button")].filter(el=>!root.contains(el)).length); updateProcesses();log("Status perangkat, aplikasi, dan proses diperbarui.");});
  $("pb-start-task").addEventListener("click",()=>{processes.set("task",{name:"Tugas pengguna",state:"berjalan"});updateProcesses();$("pb-process-status").textContent="Tugas pengguna berjalan.";log("Tugas pengguna dimulai.");});
  $("pb-stop-task").addEventListener("click",()=>{processes.delete("task");updateProcesses();$("pb-process-status").textContent="Tugas pengguna dihentikan.";log("Tugas pengguna dihentikan.");});
  $("pb-save").addEventListener("click",async()=>{try{await storage.set("uji",{pesan:"Penyimpanan PlanetBintang aktif"});$("pb-storage").textContent="Tersimpan";log("Data uji berhasil disimpan pada penyimpanan lokal browser.");}catch(e){$("pb-storage").textContent="Gagal";log("Penyimpanan gagal: "+e.message);}});
  $("pb-read").addEventListener("click",async()=>{try{const data=await storage.get("uji");$("pb-storage").textContent=data?"Terbaca":"Kosong";log(data?"Data uji ditemukan: "+JSON.stringify(data.value):"Belum ada data uji tersimpan.");}catch(e){log("Pembacaan gagal: "+e.message);}});
  updateProcesses();
  window.PBSystem = Object.freeze({
    version:"1.0.0",
    components:{root},
    apps:{list:()=>[...document.querySelectorAll("a[href],button")].filter(el=>!root.contains(el))},
    processes:{list:()=>[...processes.values()],start:(id,name)=>{processes.set(id,{name,state:"berjalan"});updateProcesses();},stop:id=>{processes.delete(id);updateProcesses();}},
    storage
  });
})();