(()=>{"use strict";
const ID=70,DB="PlanetBintangAIREBER",STORE="assets",ALLOW=new Set(["mp4","webm","json","svg","zip"]),MAX=262144000;
const $=id=>document.getElementById(id);let db,items=[],query="",format="";
const ext=n=>String(n).split(".").pop().toLowerCase();
function openDB(){return new Promise((ok,no)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(STORE))r.result.createObjectStore(STORE,{keyPath:"id"})};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
function tx(mode,fn){return new Promise((ok,no)=>{const t=db.transaction(STORE,mode);fn(t.objectStore(STORE));t.oncomplete=()=>ok();t.onerror=()=>no(t.error)})}
function read(){return new Promise((ok,no)=>{const r=db.transaction(STORE).objectStore(STORE).getAll();r.onsuccess=()=>ok(r.result.filter(x=>x.system===ID));r.onerror=()=>no(r.error)})}
function visible(){return items.filter(x=>(!query||x.name.toLowerCase().includes(query))&&(!format||x.extension===format))}
function render(){const grid=$("grid");grid.replaceChildren();for(const x of visible()){const a=document.createElement("article");a.className="asset";const t=document.createElement("div");t.className="thumb";t.textContent=x.extension.toUpperCase();const h=document.createElement("h3");h.textContent=x.name;const p=document.createElement("p");p.textContent=(x.size/1048576).toFixed(2)+" MB";const v=document.createElement("button");v.textContent="Pratinjau";v.onclick=()=>preview(x.id);const d=document.createElement("button");d.textContent="Hapus";d.onclick=()=>remove(x.id);a.append(t,h,p,v,d);grid.append(a)}$("empty").hidden=visible().length>0}
async function refresh(){items=await read();render()}
function preview(id){const x=items.find(v=>v.id===id);if(!x)return;const p=$("preview");p.replaceChildren();const h=document.createElement("h2");h.textContent=x.name;p.append(h);let m;if(x.mime.startsWith("image/")){m=document.createElement("img");m.alt=x.name}else if(x.mime.startsWith("video/")){m=document.createElement("video");m.controls=true}else if(x.mime.startsWith("audio/")){m=document.createElement("audio");m.controls=true}if(m){m.src=URL.createObjectURL(x.blob);p.append(m)}else{const q=document.createElement("p");q.textContent="Pratinjau tidak didukung.";p.append(q)}$("viewer").showModal()}
async function remove(id){await tx("readwrite",s=>s.delete(id));await refresh();$("status").textContent="Aset dihapus dari AIREBER"}
async function upload(list){let count=0;for(const f of Array.from(list)){const e=ext(f.name);if(!ALLOW.has(e)||f.size>MAX||!f.size)continue;const x={id:crypto.randomUUID(),system:ID,name:f.name,extension:e,mime:f.type||"application/octet-stream",size:f.size,blob:f,createdAt:new Date().toISOString(),visibility:"private"};await tx("readwrite",s=>s.put(x));count++}await refresh();$("status").textContent=count+" aset disimpan ke AIREBER lokal"}
$("search").oninput=e=>{query=e.target.value.toLowerCase();render()};$("filter").onchange=e=>{format=e.target.value;render()};$("reset").onclick=()=>{$("search").value="";$("filter").value="";query="";format="";render()};$("files").onchange=async e=>{await upload(e.target.files);e.target.value=""};$("close").onclick=()=>$("viewer").close();
async function start(){try{db=await openDB();await refresh();$("status").textContent="AIREBER aktif · IndexedDB siap"}catch(e){$("status").textContent="Penyimpanan gagal: "+e.message}}
window.PlanetBintangGallerySystems=window.PlanetBintangGallerySystems||{};window.PlanetBintangGallerySystems[ID]={refresh,system:ID,storage:"AIREBER"};start();
})();
// Runtime maintenance checkpoint 18.
// Runtime maintenance checkpoint 19.
// Runtime maintenance checkpoint 20.
// Runtime maintenance checkpoint 21.
// Runtime maintenance checkpoint 22.
// Runtime maintenance checkpoint 23.
// Runtime maintenance checkpoint 24.
// Runtime maintenance checkpoint 25.
// Runtime maintenance checkpoint 26.
// Runtime maintenance checkpoint 27.
// Runtime maintenance checkpoint 28.
// Runtime maintenance checkpoint 29.
// Runtime maintenance checkpoint 30.
// Runtime maintenance checkpoint 31.
// Runtime maintenance checkpoint 32.
// Runtime maintenance checkpoint 33.
// Runtime maintenance checkpoint 34.
// Runtime maintenance checkpoint 35.
// Runtime maintenance checkpoint 36.
// Runtime maintenance checkpoint 37.
// Runtime maintenance checkpoint 38.
// Runtime maintenance checkpoint 39.
// Runtime maintenance checkpoint 40.
// Runtime maintenance checkpoint 41.
// Runtime maintenance checkpoint 42.
// Runtime maintenance checkpoint 43.
// Runtime maintenance checkpoint 44.
// Runtime maintenance checkpoint 45.
// Runtime maintenance checkpoint 46.
// Runtime maintenance checkpoint 47.
// Runtime maintenance checkpoint 48.
// Runtime maintenance checkpoint 49.
// Runtime maintenance checkpoint 50.
// Runtime maintenance checkpoint 51.
// Runtime maintenance checkpoint 52.
// Runtime maintenance checkpoint 53.
// Runtime maintenance checkpoint 54.
// Runtime maintenance checkpoint 55.
// Runtime maintenance checkpoint 56.
// Runtime maintenance checkpoint 57.
// Runtime maintenance checkpoint 58.
// Runtime maintenance checkpoint 59.
// Runtime maintenance checkpoint 60.
// Runtime maintenance checkpoint 61.
// Runtime maintenance checkpoint 62.
// Runtime maintenance checkpoint 63.
// Runtime maintenance checkpoint 64.
// Runtime maintenance checkpoint 65.
// Runtime maintenance checkpoint 66.
// Runtime maintenance checkpoint 67.
// Runtime maintenance checkpoint 68.
// Runtime maintenance checkpoint 69.
// Runtime maintenance checkpoint 70.
// Runtime maintenance checkpoint 71.
// Runtime maintenance checkpoint 72.
// Runtime maintenance checkpoint 73.
// Runtime maintenance checkpoint 74.
// Runtime maintenance checkpoint 75.
// Runtime maintenance checkpoint 76.
// Runtime maintenance checkpoint 77.
// Runtime maintenance checkpoint 78.
// Runtime maintenance checkpoint 79.
// Runtime maintenance checkpoint 80.
// Runtime maintenance checkpoint 81.
// Runtime maintenance checkpoint 82.
// Runtime maintenance checkpoint 83.
// Runtime maintenance checkpoint 84.
// Runtime maintenance checkpoint 85.
// Runtime maintenance checkpoint 86.
// Runtime maintenance checkpoint 87.
// Runtime maintenance checkpoint 88.
// Runtime maintenance checkpoint 89.
// Runtime maintenance checkpoint 90.
// Runtime maintenance checkpoint 91.
// Runtime maintenance checkpoint 92.
// Runtime maintenance checkpoint 93.
// Runtime maintenance checkpoint 94.
// Runtime maintenance checkpoint 95.
// Runtime maintenance checkpoint 96.
// Runtime maintenance checkpoint 97.
// Runtime maintenance checkpoint 98.
// Runtime maintenance checkpoint 99.
// Runtime maintenance checkpoint 100.
// Runtime maintenance checkpoint 101.
// Runtime maintenance checkpoint 102.
// Runtime maintenance checkpoint 103.
// Runtime maintenance checkpoint 104.
// Runtime maintenance checkpoint 105.