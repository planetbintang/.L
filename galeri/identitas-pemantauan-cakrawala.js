/* PlanetBintang Gallery 096 — Runtime Interface Gallery
 * Integrated gallery surface. AE is private local storage; EA is approved export.
 * AIREFER is the metadata contract. No remote server status is fabricated.
 */
(()=>{
"use strict";
const ID="096";
const KEY="pb.gallery."+ID+".AE";
const EAKEY="pb.gallery."+ID+".EA";
const el=id=>document.getElementById(id);
const state={items:[],query:"",filter:"all",sort:"newest",selected:new Set(),busy:false};
const safeText=value=>String(value??"");
const now=()=>new Date().toISOString();
const uid=()=>crypto.randomUUID?crypto.randomUUID():"asset-"+Date.now()+"-"+Math.random().toString(16).slice(2);
function read(key,fallback){
  try{return JSON.parse(localStorage.getItem(key)||"null")??fallback;}
  catch(error){console.warn("AIREFER read failed",error);return fallback;}
}
function write(key,value){
  try{localStorage.setItem(key,JSON.stringify(value));return true;}
  catch(error){setStatus("Penyimpanan penuh atau tidak tersedia. Ekspor data terlebih dahulu.");console.error(error);return false;}
}
function setStatus(message){const node=el("status");if(node)node.textContent=message;}
function load(){
  const stored=read(KEY,[]);
  state.items=Array.isArray(stored)?stored.filter(x=>x&&x.id&&x.name):[];
}
function persist(){
  const ok=write(KEY,state.items);
  if(ok)render();
  return ok;
}
function kindOf(file){
  if(file.type.startsWith("image/"))return "image";
  if(file.type.startsWith("video/"))return "video";
  return "document";
}
function formatSize(bytes){
  if(bytes<1024)return bytes+" B";
  if(bytes<1048576)return (bytes/1024).toFixed(1)+" KB";
  return (bytes/1048576).toFixed(1)+" MB";
}
function escapeLabel(name){
  return safeText(name).replace(/[\\/]/g," ").slice(0,120);
}
function makeAsset(file,dataUrl){
  return {id:uid(),name:escapeLabel(file.name),type:kindOf(file),mime:file.type||"application/octet-stream",
    size:file.size,createdAt:now(),modifiedAt:file.lastModified||Date.now(),tags:[],
    description:"",favorite:false,approved:false,dataUrl:dataUrl||"",source:"upload"};
}
function addFiles(files){
  const list=Array.from(files||[]);
  if(!list.length)return;
  let added=0;
  let index=0;
  const next=()=>{
    if(index>=list.length){persist();setStatus(added+" aset ditambahkan ke AE.");return;}
    const file=list[index++];
    if(file.size>12*1024*1024){setStatus("File "+file.name+" melebihi batas 12 MB dan dilewati.");next();return;}
    const reader=new FileReader();
    reader.onload=()=>{
      const dataUrl=file.size<=1200*1024?String(reader.result||""):"";
      state.items.unshift(makeAsset(file,dataUrl));
      added++;
      next();
    };
    reader.onerror=()=>{state.items.unshift(makeAsset(file,""));added++;next();};
    if(file.size<=1200*1024)reader.readAsDataURL(file);
    else next();
  };
  next();
}
function match(item){
  const q=state.query.trim().toLowerCase();
  const hay=[item.name,item.description,item.type,...(item.tags||[])].join(" ").toLowerCase();
  const queryOk=!q||hay.includes(q);
  const filterOk=state.filter==="all"||(state.filter==="favorite"&&item.favorite)||
    (state.filter==="public"&&item.approved)||item.type===state.filter;
  return queryOk&&filterOk;
}
function visibleItems(){
  const list=state.items.filter(match);
  list.sort((a,b)=>{
    if(state.sort==="name")return a.name.localeCompare(b.name,"id");
    const delta=new Date(a.createdAt)-new Date(b.createdAt);
    return state.sort==="oldest"?delta:-delta;
  });
  return list;
}
function node(tag,className,text){
  const item=document.createElement(tag);
  if(className)item.className=className;
  if(text!==undefined)item.textContent=safeText(text);
  return item;
}
function action(label,handler){
  const button=node("button","",label);
  button.type="button";
  button.addEventListener("click",handler);
  return button;
}
function previewFor(item){
  const preview=node("div","asset-preview");
  if(item.dataUrl&&item.type==="image"){
    const image=document.createElement("img");
    image.src=item.dataUrl;image.alt=item.name;preview.append(image);
  }else if(item.dataUrl&&item.type==="video"){
    const video=document.createElement("video");
    video.src=item.dataUrl;video.controls=true;video.preload="metadata";preview.append(video);
  }else{
    const label=node("span","file-kind",item.type==="video"?"VIDEO":item.type==="image"?"IMAGE":"FILE");
    preview.append(label);
  }
  return preview;
}
function createCard(item){
  const card=node("article","asset-card");
  card.append(previewFor(item));
  const body=node("div","asset-body");
  const title=node("h2","",item.name);
  const meta=node("p","asset-meta",item.type.toUpperCase()+" · "+formatSize(item.size)+" · "+new Date(item.createdAt).toLocaleDateString("id-ID"));
  const description=node("p","asset-meta",item.description||"Belum ada deskripsi.");
  const tags=node("div","asset-tags");
  (item.tags||[]).forEach(tag=>tags.append(node("span","",tag)));
  const controls=node("div","card-actions");
  const checkbox=document.createElement("input");
  checkbox.type="checkbox";checkbox.checked=state.selected.has(item.id);
  checkbox.setAttribute("aria-label","Pilih "+item.name);
  checkbox.addEventListener("change",()=>checkbox.checked?state.selected.add(item.id):state.selected.delete(item.id));
  const favorite=action(item.favorite?"★ Favorit":"☆ Favorit",()=>{item.favorite=!item.favorite;persist();});
  const edit=action("Edit info",()=>editAsset(item));
  const publish=action(item.approved?"Cabut EA":"Setujui EA",()=>{item.approved=!item.approved;persist();});
  const remove=action("Hapus",()=>removeAsset(item));
  controls.append(checkbox,favorite,edit,publish,remove);
  body.append(title,meta,description,tags,controls);
  card.append(body);
  return card;
}
function render(){
  const root=el("workspace");if(!root)return;
  root.replaceChildren();
  const list=visibleItems();
  list.forEach(item=>root.append(createCard(item)));
  el("total").textContent=String(state.items.length);
  el("visible").textContent=String(list.length);
  el("publicCount").textContent=String(state.items.filter(x=>x.approved).length);
  el("empty").hidden=list.length!==0;
}
function editAsset(item){
  const description=prompt("Deskripsi aset:",item.description||"");
  if(description===null)return;
  const tags=prompt("Tag, pisahkan dengan koma:",(item.tags||[]).join(","));
  if(tags===null)return;
  item.description=description.slice(0,500);
  item.tags=tags.split(",").map(x=>x.trim()).filter(Boolean).slice(0,20);
  item.modifiedAt=now();persist();
}
function removeAsset(item){
  if(!confirm("Hapus "+item.name+" dari AE?"))return;
  state.items=state.items.filter(x=>x.id!==item.id);
  state.selected.delete(item.id);persist();
}
function download(filename,data){
  const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob);
  const link=document.createElement("a");link.href=url;link.download=filename;
  document.body.append(link);link.click();link.remove();URL.revokeObjectURL(url);
}
function exportPrivate(){
  download("planetbintang-gallery-096-AE.json",{format:"AIREFER/1",system:ID,exportedAt:now(),records:state.items});
  setStatus("Ekspor AE dibuat pada perangkat ini.");
}
function exportPublic(){
  const approved=state.items.filter(x=>x.approved).map(({id,name,type,mime,size,createdAt,tags,description,dataUrl})=>
    ({id,name,type,mime,size,createdAt,tags,description,dataUrl}));
  if(!approved.length){setStatus("Belum ada aset yang disetujui untuk EA.");return;}
  const manifest={format:"AIREFER-EA/1",system:ID,createdAt:now(),visibility:"public-approved",records:approved};
  write(EAKEY,manifest);
  download("planetbintang-gallery-096-EA-public.json",manifest);
  setStatus(approved.length+" aset disiapkan untuk publikasi EA.");
}
function importJson(file){
  const reader=new FileReader();
  reader.onload=()=>{
    try{
      const data=JSON.parse(String(reader.result||""));
      if(!data||!Array.isArray(data.records))throw new Error("Format AIREFER tidak valid.");
      const incoming=data.records.filter(x=>x&&typeof x.name==="string").map(x=>({...x,id:uid(),approved:false,createdAt:now()}));
      state.items=[...incoming,...state.items];persist();
      setStatus(incoming.length+" aset berhasil diimpor sebagai privat AE.");
    }catch(error){setStatus("Impor gagal: "+error.message);}
  };
  reader.readAsText(file);
}
function bind(){
  el("q").addEventListener("input",event=>{state.query=event.target.value;render();});
  el("filter").addEventListener("change",event=>{state.filter=event.target.value;render();});
  el("sort").addEventListener("change",event=>{state.sort=event.target.value;render();});
  el("upload").addEventListener("click",()=>el("fileInput").click());
  el("fileInput").addEventListener("change",event=>{addFiles(event.target.files);event.target.value="";});
  el("export").addEventListener("click",exportPrivate);
  el("import").addEventListener("click",()=>el("importInput").click());
  el("importInput").addEventListener("change",event=>{if(event.target.files[0])importJson(event.target.files[0]);event.target.value="";});
  el("publish").addEventListener("click",()=>{
    if(!state.selected.size){setStatus("Pilih aset terlebih dahulu untuk disetujui ke EA.");return;}
    state.items.forEach(item=>{if(state.selected.has(item.id))item.approved=true;});
    state.selected.clear();persist();exportPublic();
  });
  document.addEventListener("keydown",event=>{
    if(event.key==="/"&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){event.preventDefault();el("q").focus();}
  });
}
function init(){
  load();bind();render();
  setStatus("096 · Runtime Interface Gallery siap · interface previews, compatibility labels and runtime asset inspection.");
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();