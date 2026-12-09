/* PlanetBintang Gallery 49 - client-side functional gallery */
"use strict";
(()=>{
const SYSTEM=49;
const KEY="pb.gallery.49.v1";
const IMAGE_NAMES=["ALUNIVERS.jpg","ALUNIVERS1.jpg","ALUNIVERS2.jpg","ALUNIVERS3.jpg","ALUNIVERS4.jpg","ALUNIVERS5.jpg","ALUNIVERS6.jpg","ALUNIVERS7.jpg","ALUNIVERS8.jpg","APLIKASI.jpg","MONITOR.jpg","MONITORLAYAR.jpg","sumberbrowser.png","sumberjam.png","sumberjaringanwifi.png","sumberkontak.png"];
const grid=document.querySelector("#grid");
const search=document.querySelector("#search");
const category=document.querySelector("#category");
const status=document.querySelector("#status");
const count=document.querySelector("#count");
const empty=document.querySelector("#empty");
const viewer=document.querySelector("#viewer");
let records=[];
let visible=[];
let slideTimer=null;
let activeIndex=0;
let albums=["Visual","Perangkat","Antarmuka","Arsip"];
const escapeText=value=>String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
function loadLocal(){
 try{const parsed=JSON.parse(localStorage.getItem(KEY)||"[]");records=Array.isArray(parsed)?parsed.filter(x=>x&&typeof x.name==="string"&&typeof x.src==="string"):[]}
 catch(error){records=[];status.textContent="Data lokal tidak dapat dibaca."}
}
function sourceRecords(){
 return IMAGE_NAMES.map((name,index)=>({id:"repo-"+index,name,src:"../../"+name,category:index<9?"Visual":index<12?"Perangkat":"Antarmuka",origin:"Repositori",favorite:false,tags:[]})).concat(records);
}
function persist(){
 try{localStorage.setItem(KEY,JSON.stringify(records));return true}
 catch(error){status.textContent="Penyimpanan browser penuh; kurangi ukuran gambar.";return false}
}
function makeCard(item,index){
 const card=document.createElement("article");card.className="card";
 const image=document.createElement("img");image.src=item.src;image.alt=item.name;image.loading="lazy";image.addEventListener("click",()=>openViewer(index));
 image.addEventListener("error",()=>{image.alt="Gambar tidak tersedia: "+item.name;image.style.opacity=".35"});
 const body=document.createElement("div");body.className="card-body";
 const heading=document.createElement("h2");heading.textContent=item.name;
 const detail=document.createElement("p");detail.textContent=(item.category||"Visual")+" · "+(item.origin||"Perangkat");
 const actions=document.createElement("div");actions.className="card-actions";
 const fav=document.createElement("button");fav.className="favorite";fav.textContent=item.favorite?"★ Favorit":"☆ Favorit";fav.addEventListener("click",()=>toggleFavorite(item));
 const view=document.createElement("button");view.textContent="Lihat";view.addEventListener("click",()=>openViewer(index));
 actions.append(fav,view);
 if(item.origin==="Perangkat"){const remove=document.createElement("button");remove.className="danger";remove.textContent="Hapus";remove.addEventListener("click",()=>removeLocal(item.id));actions.append(remove)}
 body.append(heading,detail,actions);card.append(image,body);return card;
}
function render(){
 const albumSelect=category;
 const selectedBefore=albumSelect.value;
 albumSelect.replaceChildren(new Option("Semua kategori",""));
 albums.forEach(name=>albumSelect.add(new Option(name,name)));
 if(albums.includes(selectedBefore))albumSelect.value=selectedBefore;
 const query=search.value.trim().toLowerCase();const selected=category.value;
 visible=sourceRecords().filter(item=>(!query||(item.name+" "+(item.tags||[]).join(" ")).toLowerCase().includes(query))&&(!selected||item.category===selected));
 if("albums"==="favorites")visible=visible.filter(x=>x.favorite);
 grid.replaceChildren();visible.forEach((item,index)=>grid.append(makeCard(item,index)));
 count.textContent=String(visible.length);empty.hidden=visible.length>0;
 status.textContent=records.length+" item lokal · "+IMAGE_NAMES.length+" referensi repositori";
}
function toggleFavorite(item){
 if(item.origin==="Perangkat"){const target=records.find(x=>x.id===item.id);if(target)target.favorite=!target.favorite}
 else{records.push({...item,origin:"Perangkat",id:"favorite-"+item.id,favorite:true})}
 persist();render();
}
function removeLocal(id){if(!confirm("Hapus item lokal ini dari browser?"))return;records=records.filter(x=>x.id!==id);persist();render()}
function openViewer(index){
 activeIndex=index;const item=visible[activeIndex];if(!item)return;
 document.querySelector("#viewerImage").src=item.src;document.querySelector("#viewerImage").alt=item.name;
 document.querySelector("#viewerTitle").textContent=item.name;document.querySelector("#viewerInfo").textContent=item.category||"Gambar galeri";
 if(!viewer.open)viewer.showModal();
}
function move(step){if(!visible.length)return;activeIndex=(activeIndex+step+visible.length)%visible.length;openViewer(activeIndex)}
function stopSlide(){if(slideTimer){clearInterval(slideTimer);slideTimer=null}}
function startSlide(){if(!visible.length){status.textContent="Tidak ada gambar untuk slideshow.";return}stopSlide();openViewer(0);slideTimer=setInterval(()=>move(1),2600);status.textContent="Slideshow berjalan · tekan Tutup untuk berhenti"}
async function addFiles(fileList){
 let added=0;
 for(const file of Array.from(fileList||[])){
  if(!file.type.startsWith("image/"))continue;
  if(file.size>3*1024*1024){status.textContent=file.name+" melebihi batas 3 MB.";continue}
  const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file)});
  records.unshift({id:"local-"+Date.now()+"-"+Math.random().toString(36).slice(2),name:file.name,src:data,category:"Arsip",origin:"Perangkat",favorite:false,tags:[]});added++;
 }
 if(persist()){status.textContent=added+" gambar ditambahkan ke penyimpanan browser."}render();
}
function exportMetadata(){
 const lines=["AIREBER GALLERY EXPORT","SYSTEM="+SYSTEM,"CREATED="+new Date().toISOString(),"COUNT="+records.length,""];
 records.forEach((item,index)=>lines.push((index+1)+"|"+item.name+"|"+(item.category||"Arsip")+"|"+(item.favorite?"favorite":"normal")));
 const blob=new Blob([lines.join("\n")],{type:"text/plain;charset=utf-8"});const url=URL.createObjectURL(blob);const link=document.createElement("a");link.href=url;link.download="aireber-galeri-"+SYSTEM+".aireber";link.click();URL.revokeObjectURL(url);
}
document.querySelector("#upload").addEventListener("change",event=>{addFiles(event.target.files);event.target.value=""});
document.querySelector("#refresh").addEventListener("click",()=>{loadLocal();render()});
document.querySelector("#newAlbum").addEventListener("click",()=>{const name=prompt("Nama album baru:");if(!name||!name.trim())return;const clean=name.trim().slice(0,40);if(!albums.some(x=>x.toLowerCase()===clean.toLowerCase()))albums.push(clean);category.value=clean;render();status.textContent="Album "+clean+" siap digunakan sebagai kategori koleksi."});
document.querySelector("#export").addEventListener("click",exportMetadata);
document.querySelector("#clear").addEventListener("click",()=>{if(!confirm("Hapus seluruh gambar yang diunggah pada browser ini? Gambar repositori tidak terpengaruh."))return;records=[];persist();render()});
document.querySelector("#slideshow").addEventListener("click",startSlide);
document.querySelector("#closeViewer").addEventListener("click",()=>{stopSlide();viewer.close()});
document.querySelector("#previous").addEventListener("click",()=>move(-1));
document.querySelector("#next").addEventListener("click",()=>move(1));
viewer.addEventListener("close",stopSlide);
search.addEventListener("input",render);category.addEventListener("change",render);
loadLocal();render();
window.PBGallery={system:SYSTEM,refresh:render,exportMetadata};
})();

// Initialize after the deferred script is parsed.
// Isolate records under a unique storage key.
// Reject malformed local records before rendering.
// Keep repository assets read-only.
// Never write to the remote repository from browser code.
// Limit image size before data URL conversion.
// Report storage failures without crashing.
// Stop slideshow timers when viewer closes.
// Use DOM text APIs for user-controlled labels.
// Filter search results deterministically.