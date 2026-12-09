(()=>{'use strict';
const SYSTEM='recently-uploaded',KEY='planetbintang.aireber.gallery.v1';
const $=s=>document.querySelector(s),gallery=$('#gallery'),query=$('#query'),category=$('#category'),sort=$('#sort'),upload=$('#upload'),status=$('#status'),empty=$('#empty');
const escapeHTML=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){status.textContent='AIREBER gagal membaca penyimpanan lokal.';console.error(e);return[]}};
let records=load();
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(records));return true}catch(e){status.textContent='Kuota penyimpanan penuh atau browser menolak akses.';console.error(e);return false}};
const size=n=>n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(1)+' MB';
const kind=f=>f.type.startsWith('image/')?'Foto':f.type.startsWith('video/')?'Video':f.type==='application/pdf'?'Dokumen':'Lainnya';
function selectRecords(){const q=query.value.trim().toLowerCase();let a=records.filter(x=>(x.name+' '+x.type+' '+x.category+' '+(x.tags||[]).join(' ')).toLowerCase().includes(q)&&(category.value==='all'||x.category===category.value));
if(SYSTEM==='favorites')a=a.filter(x=>x.favorite);if(SYSTEM==='recently-viewed')a=a.filter(x=>x.lastViewedAt).sort((x,y)=>y.lastViewedAt-x.lastViewedAt);else if(SYSTEM==='recently-uploaded')a.sort((x,y)=>y.createdAt-x.createdAt);else if(sort.value==='name')a.sort((x,y)=>x.name.localeCompare(y.name));else if(sort.value==='oldest')a.sort((x,y)=>x.createdAt-y.createdAt);else if(sort.value==='size')a.sort((x,y)=>y.size-x.size);else a.sort((x,y)=>y.createdAt-x.createdAt);return a}
function makeCard(x){const el=document.createElement('article');el.className='asset';const preview=x.dataUrl&&x.type.startsWith('image/')?`<img src="${x.dataUrl}" alt="${escapeHTML(x.name)}">`:x.dataUrl&&x.type.startsWith('video/')?`<video src="${x.dataUrl}" muted></video>`:'<span>▧</span>';
el.innerHTML=`<div class="preview">${preview}</div><div class="body"><h2>${escapeHTML(x.name)}</h2><small>${escapeHTML(x.category)} · ${size(x.size)} · ${new Date(x.createdAt).toLocaleDateString('id-ID')}</small><div><button data-action="favorite" data-id="${escapeHTML(x.id)}" aria-pressed="${!!x.favorite}">${x.favorite?'♥ Favorit':'♡ Favorit'}</button><button data-action="view" data-id="${escapeHTML(x.id)}">Lihat</button></div></div>`;return el}
function render(){const a=selectRecords();gallery.replaceChildren(...a.map(makeCard));empty.hidden=a.length>0;status.textContent=`AIREBER aktif · ${a.length} aset ditampilkan dari ${records.length} tersimpan · ${SYSTEM}`}
function readFile(file){return new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()+Math.random()),name:file.name,type:file.type||'application/octet-stream',category:kind(file),size:file.size,createdAt:Date.now(),favorite:false,tags:[],dataUrl:reader.result});reader.onerror=()=>resolve(null);reader.readAsDataURL(file)})}
upload.addEventListener('change',async()=>{const files=Array.from(upload.files||[]);for(const file of files){const row=await readFile(file);if(row)records.unshift(row)}if(persist())status.textContent=`${files.length} berkas disimpan oleh AIREBER.`;upload.value='';render()});
gallery.addEventListener('click',event=>{const button=event.target.closest('button[data-action]');if(!button)return;const row=records.find(x=>x.id===button.dataset.id);if(!row)return;if(button.dataset.action==='favorite')row.favorite=!row.favorite;if(button.dataset.action==='view'){row.lastViewedAt=Date.now();if(row.dataUrl)window.open(row.dataUrl,'_blank','noopener')}persist();render()});
[query,category,sort].forEach(control=>control.addEventListener('input',render));
window.addEventListener('storage',event=>{if(event.key===KEY){records=load();render()}});
window.AIREBERGallery={list:()=>records.slice(),refresh:render,system:SYSTEM,storageKey:KEY};
render();
})();


















































































