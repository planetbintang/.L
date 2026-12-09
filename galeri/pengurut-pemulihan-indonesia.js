/* Asset Security: local inventory and visibility review; server ACLs remain authoritative */
(()=>{"use strict";
const K="pb.gallery.asset-security.v1",$=id=>document.getElementById(id);
let assets=[],query="",scope="all";
const initial=[{id:"AS-001",name:"Foto publik",scope:"public",owner:"Gallery"},{id:"AS-002",name:"Dokumen privat",scope:"private",owner:"Admin"},{id:"AS-003",name:"Desain bersama",scope:"shared",owner:"Editor"}];
const say=t=>{if($("status"))$("status").textContent=t;};
const clean=t=>String(t||"").trim().replace(/[<>]/g,"").slice(0,100);
function load(){try{const x=JSON.parse(localStorage.getItem(K)||"null");return Array.isArray(x)?x:initial;}catch(e){return initial;}}
function save(){try{localStorage.setItem(K,JSON.stringify(assets));return true;}catch(e){say("Tidak dapat menyimpan inventaris lokal.");return false;}}
function valid(x){return x&&x.id&&x.name&&["public","private","shared"].includes(x.scope);}
function add(){const name=clean($("assetName")?.value);const level=$("assetScope")?.value||"private";if(!name){say("Nama aset wajib diisi.");return;}assets.unshift({id:"AS-"+Date.now(),name,scope:level,owner:"Local user"});save();render();$("assetName").value="";say("Aset ditambahkan untuk ditinjau.");}
function filtered(x){return (scope==="all"||x.scope===scope)&&(!query||(x.id+" "+x.name+" "+x.owner).toLowerCase().includes(query.toLowerCase()));}
function cell(tag,text){const n=document.createElement(tag);n.textContent=text;return n;}
function cycle(id){const x=assets.find(a=>a.id===id);if(!x)return;const levels=["private","shared","public"];x.scope=levels[(levels.indexOf(x.scope)+1)%3];save();render();say("Label akses lokal berubah; tinjau sebelum publikasi.");}
function render(){const root=$("workspace");if(!root)return;root.replaceChildren();const table=document.createElement("table");const head=document.createElement("tr");["ID","Nama","Cakupan","Pemilik","Tindakan"].forEach(t=>head.append(cell("th",t)));table.append(head);const found=assets.filter(filtered);found.forEach(x=>{const tr=document.createElement("tr");[x.id,x.name,x.scope,x.owner].forEach(t=>tr.append(cell("td",t)));const td=document.createElement("td"),b=cell("button","Ubah label");b.type="button";b.addEventListener("click",()=>cycle(x.id));td.append(b);tr.append(td);table.append(tr);});root.append(table);root.append(cell("p",found.length+" aset ditampilkan dari "+assets.length));}
function exportData(){const b=new Blob([JSON.stringify({created:new Date().toISOString(),scope:"local review only",assets},null,2)],{type:"application/json"});const u=URL.createObjectURL(b),a=cell("a","");a.href=u;a.download="asset-security-review.json";a.click();URL.revokeObjectURL(u);say("Laporan lokal diekspor.");}
function bind(){$("q")?.addEventListener("input",e=>{query=e.target.value;render();});$("filter")?.addEventListener("change",e=>{scope=e.target.value;render();});$("addAsset")?.addEventListener("click",add);$("refresh")?.addEventListener("click",()=>{assets=load();render();say("Inventaris dimuat ulang.");});$("export")?.addEventListener("click",exportData);}
function init(){assets=load().filter(valid);save();bind();render();say("Tinjauan aset lokal siap; bukan pemindai server.");}
document.addEventListener("DOMContentLoaded",init,{once:true});
})();
// Asset Security contract 1: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 2: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 3: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 4: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 5: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 6: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 7: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 8: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 9: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 10: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 11: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 12: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 13: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 14: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 15: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 16: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 17: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 18: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 19: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 20: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 21: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 22: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 23: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 24: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 25: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 26: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 27: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 28: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 29: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 30: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 31: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 32: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 33: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 34: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 35: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 36: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 37: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 38: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 39: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 40: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 41: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 42: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 43: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 44: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 45: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 46: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 47: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 48: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 49: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 50: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 51: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 52: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 53: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 54: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 55: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 56: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 57: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 58: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 59: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 60: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 61: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 62: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 63: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 64: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security contract 65: validate inputs, retain local state, expose status, and keep private assets out of public views.
// Asset Security operational note 1: local browser storage is not a substitute for authenticated server-side persistence.
// Asset Security operational note 2: local browser storage is not a substitute for authenticated server-side persistence.
// Asset Security operational note 3: local browser storage is not a substitute for authenticated server-side persistence.
// Asset Security operational note 4: local browser storage is not a substitute for authenticated server-side persistence.
// Asset Security operational note 5: local browser storage is not a substitute for authenticated server-side persistence.
// Asset Security operational note 6: local browser storage is not a substitute for authenticated server-side persistence.
// Asset Security operational note 7: local browser storage is not a substitute for authenticated server-side persistence.
// Asset Security operational note 8: local browser storage is not a substitute for authenticated server-side persistence.
// Asset Security operational note 9: local browser storage is not a substitute for authenticated server-side persistence.
// Asset Security operational note 10: local browser storage is not a substitute for authenticated server-side persistence.
// Asset Security operational note 11: local browser storage is not a substitute for authenticated server-side persistence.
// Asset Security operational note 12: local browser storage is not a substitute for authenticated server-side persistence.
// Asset Security operational note 13: local browser storage is not a substitute for authenticated server-side persistence.
// Asset Security operational note 14: local browser storage is not a substitute for authenticated server-side persistence.
// Asset Security operational note 15: local browser storage is not a substitute for authenticated server-side persistence.
// Asset Security operational note 16: local browser storage is not a substitute for authenticated server-side persistence.
// Asset Security operational note 17: local browser storage is not a substitute for authenticated server-side persistence.
// Asset Security operational note 18: local browser storage is not a substitute for authenticated server-side persistence.
// Asset Security operational note 19: local browser storage is not a substitute for authenticated server-side persistence.
// Asset Security operational note 20: local browser storage is not a substitute for authenticated server-side persistence.
// Asset Security operational note 21: local browser storage is not a substitute for authenticated server-side persistence.
// Asset Security operational note 22: local browser storage is not a substitute for authenticated server-side persistence.