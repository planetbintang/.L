/* PlanetBintang Activity Logs — browser-side activity journal */
(()=> {
"use strict";
const KEY="pb.gallery.activity.v1";
const $=id=>document.getElementById(id);
const state={items:[],query:"",filter:"all"};
const now=()=>new Date().toISOString();
const safe=value=>String(value??"").replace(/[<>]/g,"");
function read(){try{const value=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(value)?value:[];}catch(error){console.warn("Log storage unavailable",error);return [];}}
function write(){try{localStorage.setItem(KEY,JSON.stringify(state.items));return true;}catch(error){setStatus("Penyimpanan browser penuh atau tidak tersedia.");return false;}}
function setStatus(message){const node=$("status");if(node)node.textContent=message;}
function record(action,detail=""){
 const entry={id:crypto.randomUUID?crypto.randomUUID():String(Date.now())+"-"+Math.random().toString(16).slice(2),action:safe(action),detail:safe(detail),at:now(),level:"info"};
 state.items.unshift(entry);state.items=state.items.slice(0,500);write();render();
}
function formatDate(value){const date=new Date(value);return Number.isNaN(date.getTime())?"Waktu tidak valid":date.toLocaleString("id-ID");}
function matches(item){const query=state.query.toLowerCase();const text=[item.action,item.detail,item.level].join(" ").toLowerCase();return (!query||text.includes(query))&&(state.filter==="all"||item.level===state.filter);}
function makeCell(tag,text,className){const node=document.createElement(tag);node.textContent=text;if(className)node.className=className;return node;}
function render(){
 const root=$("workspace");if(!root)return;root.replaceChildren();const visible=state.items.filter(matches);
 const summary=document.createElement("div");summary.className="summary";
 summary.append(makeCell("strong",String(state.items.length)+" aktivitas tersimpan"),makeCell("span",String(visible.length)+" hasil ditampilkan"));root.append(summary);
 if(!visible.length){root.append(makeCell("p","Belum ada aktivitas yang cocok."));return;}
 const list=document.createElement("ol");list.className="activity-list";
 visible.forEach(item=>{const row=document.createElement("li");row.className="activity-row";const heading=makeCell("strong",item.action);const detail=makeCell("p",item.detail||"Tidak ada rincian tambahan.");const time=makeCell("time",formatDate(item.at));time.dateTime=item.at;row.append(heading,detail,time);list.append(row);});
 root.append(list);
}
function exportLogs(){
 const blob=new Blob([JSON.stringify(state.items,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const link=document.createElement("a");
 link.href=url;link.download="planetbintang-activity-logs.json";link.click();URL.revokeObjectURL(url);setStatus("Riwayat berhasil diekspor.");
}
function clearLogs(){if(!state.items.length){setStatus("Tidak ada riwayat untuk dihapus.");return;}if(!window.confirm("Hapus seluruh riwayat aktivitas lokal?"))return;state.items=[];write();render();setStatus("Riwayat lokal dihapus.");}
function bind(){
 $("q")?.addEventListener("input",event=>{state.query=event.target.value;render();});
 $("filter")?.addEventListener("change",event=>{state.filter=event.target.value;render();});
 $("refresh")?.addEventListener("click",()=>{state.items=read();render();setStatus("Data dimuat ulang.");});
 $("export")?.addEventListener("click",exportLogs);$("clear")?.addEventListener("click",clearLogs);
 $("logAction")?.addEventListener("click",()=>{const detail=$("detail")?.value.trim()||"Aktivitas dicatat dari panel galeri.";record("Catatan manual",detail);if($("detail"))$("detail").value="";setStatus("Aktivitas baru ditambahkan.");});
}
function seed(){if(state.items.length)return;state.items=[{id:"seed-1",action:"Sistem galeri dibuka",detail:"Panel Activity Logs siap digunakan.",at:now(),level:"info"},{id:"seed-2",action:"Penyimpanan lokal diperiksa",detail:"Riwayat disimpan pada browser perangkat ini.",at:now(),level:"info"}];write();}
function init(){state.items=read();seed();bind();render();record("Sesi dimulai","Activity Logs berhasil diinisialisasi.");}
document.addEventListener("DOMContentLoaded",init,{once:true});
})();