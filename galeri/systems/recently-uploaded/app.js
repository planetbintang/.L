(()=>{'use strict';
const SYSTEM='recently-uploaded',KEY='planetbintang.gallery.assets.v1';
const $=s=>document.querySelector(s),gallery=$('#gallery'),query=$('#query'),category=$('#category'),sort=$('#sort'),upload=$('#upload'),status=$('#status'),empty=$('#empty');
const escapeHTML=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function load(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){status.textContent='AIREBER gagal membaca data lokal.';console.error(e);return[]}}
let assets=load();
function save(){try{localStorage.setItem(KEY,JSON.stringify(assets));return true}catch(e){status.textContent='Kuota penyimpanan browser penuh atau tidak tersedia.';return false}}
function formatSize(n){return n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(1)+' MB'}
function detectCategory(f){return f.type.startsWith('image/')?'Foto':f.type.startsWith('video/')?'Video':f.type==='application/pdf'?'Dokumen':'Lainnya'}
function selectRows(){let term=query.value.trim().toLowerCase();let rows=assets.filter(x=>(x.name+' '+x.type+' '+x.category+' '+(x.tags||[]).join(' ')).toLowerCase().includes(term)&&(category.value==='all'||x.category===category.value));
if(SYSTEM==='favorites')rows=rows.filter(x=>x.favorite);if(SYSTEM==='recently-viewed')rows=rows.filter(x=>x.lastViewedAt).sort((a,b)=>(b.lastViewedAt||0)-(a.lastViewedAt||0));if(SYSTEM==='recently-uploaded')rows=rows.sort((a,b)=>b.createdAt-a.createdAt);
if(sort.value==='name')rows.sort((a,b)=>a.name.localeCompare(b.name));else if(sort.value==='oldest')rows.sort((a,b)=>a.createdAt-b.createdAt);else if(sort.value==='size')rows.sort((a,b)=>b.size-a.size);else if(SYSTEM!=='recently-viewed'&&SYSTEM!=='recently-uploaded')rows.sort((a,b)=>b.createdAt-a.createdAt);return rows}
function createCard(x){let el=document.createElement('article');let media=x.dataUrl&&x.type.startsWith('image/')?`<img src="${x.dataUrl}" alt="${escapeHTML(x.name)}">`:x.dataUrl&&x.type.startsWith('video/')?`<video src="${x.dataUrl}" muted controls></video>`:'<span>▧</span>';
el.innerHTML=`<div class="preview">${media}</div><div class="body"><h2>${escapeHTML(x.name)}</h2><small>${escapeHTML(x.category)} · ${formatSize(x.size)} · ${new Date(x.createdAt).toLocaleString('id-ID')}</small><div><button data-action="favorite" data-id="${escapeHTML(x.id)}" aria-pressed="${!!x.favorite}">${x.favorite?'♥ Favorit':'♡ Favorit'}</button><button data-action="view" data-id="${escapeHTML(x.id)}">Lihat</button></div></div>`;return el}
function render(){let rows=selectRows();gallery.replaceChildren(...rows.map(createCard));empty.hidden=rows.length>0;status.textContent=`${rows.length} ditampilkan · ${assets.length} total · AIREBER ${SYSTEM} aktif`}
function readFile(file){return new Promise(resolve=>{let reader=new FileReader();reader.onload=()=>resolve({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()+Math.random()),name:file.name,type:file.type||'application/octet-stream',category:detectCategory(file),size:file.size,createdAt:Date.now(),favorite:false,tags:[],dataUrl:reader.result});reader.onerror=()=>resolve(null);reader.readAsDataURL(file)})}
upload.addEventListener('change',async()=>{let files=Array.from(upload.files||[]);for(let file of files){let item=await readFile(file);if(item)assets.unshift(item)}if(save())status.textContent=`${files.length} berkas disimpan melalui AIREBER lokal.`;upload.value='';render()});
gallery.addEventListener('click',event=>{let button=event.target.closest('button[data-action]');if(!button)return;let item=assets.find(x=>x.id===button.dataset.id);if(!item)return;if(button.dataset.action==='favorite')item.favorite=!item.favorite;if(button.dataset.action==='view'){item.lastViewedAt=Date.now();if(item.dataUrl)window.open(item.dataUrl,'_blank','noopener')}save();render()});
[query,category,sort].forEach(control=>control.addEventListener('input',render));
window.addEventListener('storage',event=>{if(event.key===KEY){assets=load();render()}});
window.AIREBERGallery={list:()=>assets.slice(),refresh:render,system:SYSTEM,storageKey:KEY};
render();
})();

















































































