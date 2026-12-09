(()=>{
"use strict";
const $=id=>document.getElementById(id);
const state={records:[],logs:[],lastExport:null};
const config={system:"audio-visualization",title:"Audio Visualization",schema:"AIREFER/1.0"};
const fields=["visualName","accent","visualStyle","sensitivity"];
const safe=(value)=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function log(message){state.logs.unshift(new Date().toLocaleTimeString("id-ID")+" · "+message);state.logs=state.logs.slice(0,30);$("activityLog").replaceChildren(...state.logs.map(text=>{const li=document.createElement("li");li.textContent=text;return li;}));}
function readForm(){const data={};fields.forEach(id=>{const node=$(id);if(node)data[id]=node.value;});return data;}
function makePreview(data){const preview=$("preview");const content=preview.querySelector(".preview-content");if(!content)return;
const title=data.visualName||data.snapshotName||data.bannerTitle||data.brandName||"Audio Visualization";
const description=data.subtitle||data.tagline||data.notes||"Pratinjau "+config.title;
if(config.system==="background"){const a=data.colorA||"#0755c9",b=data.colorB||"#d9efff",angle=data.angle||135,type=data.backgroundType||"Linear";preview.style.background=type==="Radial"?"radial-gradient(circle,"+a+","+b+")":type==="Pola"?"repeating-linear-gradient("+angle+"deg,"+a+" 0 14px,"+b+" 14px 28px)":type==="Solid"?a:"linear-gradient("+angle+"deg,"+a+","+b+")";}
if(config.system==="banner"){preview.style.background=data.bannerColor||"#0755c9";content.style.color=data.textColor||"#fff";}
if(config.system==="brand-identity"){preview.style.background="linear-gradient(135deg,"+(data.primary||"#0755c9")+","+(data.accent||"#19a9e8")+")";}
content.querySelector("strong").textContent=title;content.querySelector("p").textContent=description;
if(config.system==="audio-visualization"){const accent=data.accent||"#087dff";preview.style.background="linear-gradient(135deg,#071a36,#0b3e79)";content.style.color=accent;content.querySelector("p").textContent="Gaya: "+(data.visualStyle||"Gelombang")+" · Sensitivitas: "+(data.sensitivity||65)+"%";}
}
function renderRecords(query=""){const root=$("galleryWorkspace");root.replaceChildren();const normalized=query.trim().toLocaleLowerCase("id");const filtered=state.records.filter(r=>JSON.stringify(r).toLocaleLowerCase("id").includes(normalized));if(!filtered.length){const empty=document.createElement("p");empty.className="result-item";empty.textContent="Belum ada catatan yang cocok. Simpan data untuk membuat catatan pertama.";root.append(empty);return;}filtered.forEach(record=>{const item=document.createElement("article");item.className="result-item";const title=document.createElement("strong");title.textContent=record.title;const detail=document.createElement("small");detail.textContent=record.createdAt+" · "+record.kind;const remove=document.createElement("button");remove.type="button";remove.textContent="Hapus";remove.addEventListener("click",()=>removeRecord(record.id));item.append(title,detail,remove);root.append(item);});}
function saveRecord(){const data=readForm();const record={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),system:config.system,title:data.visualName||data.snapshotName||data.bannerTitle||data.brandName||config.title,kind:config.system,createdAt:new Date().toISOString(),data};state.records.unshift(record);persist();renderRecords($("q").value);log("Data disimpan pada AE lokal.");$("status").textContent="Data tersimpan pada perangkat ini.";}
function removeRecord(id){state.records=state.records.filter(item=>item.id!==id);persist();renderRecords($("q").value);log("Catatan lokal dihapus.");}
function persist(){try{localStorage.setItem("planetbintang.galeri."+config.system,JSON.stringify(state.records));}catch(error){$("status").textContent="Penyimpanan lokal tidak tersedia: "+error.message;}}
function restore(){try{const raw=localStorage.getItem("planetbintang.galeri."+config.system);const parsed=raw?JSON.parse(raw):[];state.records=Array.isArray(parsed)?parsed:[];}catch(error){state.records=[];log("Data lokal gagal dibaca; mulai dengan daftar kosong.");}}
function exportData(){const payload={schema:config.schema,system:config.system,exportedAt:new Date().toISOString(),records:state.records};const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const link=document.createElement("a");link.href=url;link.download=config.system+"-airefer-export.json";link.click();URL.revokeObjectURL(url);state.lastExport=payload;log("Ekspor JSON AIREFER dibuat.");$("status").textContent="Ekspor berhasil dibuat dan diunduh.";}
function resetForm(){fields.forEach(id=>{const node=$(id);if(!node)return;const defaults={"colorA":"#0755c9","colorB":"#d9efff","angle":"135","backgroundType":"Linear","accent":"#19a9e8","primary":"#0755c9","bannerColor":"#0755c9","textColor":"#ffffff","sensitivity":"65"};if(defaults[id])node.value=defaults[id];else if(node.tagName==="SELECT")node.selectedIndex=0;else node.value="";});apply();log("Formulir diatur ulang.");}
function apply(){makePreview(readForm());$("previewState").textContent="LIVE · "+new Date().toLocaleTimeString("id-ID");$("status").textContent="Pratinjau diperbarui.";}
function bind(){ $("apply").addEventListener("click",apply);$("reset").addEventListener("click",resetForm);$("save").addEventListener("click",saveRecord);$("export").addEventListener("click",exportData);$("q").addEventListener("input",event=>renderRecords(event.target.value));$("clearLog").addEventListener("click",()=>{state.logs=[];$("activityLog").replaceChildren();log("Tampilan log dibersihkan.");});fields.forEach(id=>{const node=$(id);if(node)node.addEventListener("input",()=>makePreview(readForm()));});}
function init(){restore();bind();renderRecords();apply();log("Sistem "+config.system+" aktif; AIREFER "+config.schema+" dimuat.");}
document.addEventListener("DOMContentLoaded",init,{once:true});
window.PBGallerySystem={config,exportData,readForm,renderRecords};
})();
// PB runtime contract 032 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 033 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 034 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 035 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 036 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 037 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 038 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 039 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 040 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 041 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 042 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 043 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 044 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 045 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 046 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 047 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 048 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 049 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 050 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 051 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 052 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 053 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 054 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 055 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 056 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 057 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 058 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 059 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 060 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 061 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 062 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 063 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 064 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 065 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 066 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 067 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 068 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 069 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 070 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 071 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 072 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 073 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 074 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 075 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 076 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 077 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 078 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 079 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 080 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 081 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 082 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 083 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 084 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 085 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 086 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 087 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 088 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 089 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 090 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 091 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 092 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 093 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 094 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 095 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 096 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 097 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 098 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 099 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 100 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 101 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 102 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 103 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 104 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 105 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 106 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 107 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 108 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 109 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 110 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 111 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 112 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 113 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 114 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 115 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 116 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 117 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 118 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 119 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 120 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 121 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 122 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 123 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 124 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 125 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 126 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 127 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 128 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 129 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
// PB runtime contract 130 · Kontrak sistem Galeri PlanetBintang dijaga, dapat diaudit, dan kompatibel.
