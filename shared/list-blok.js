(()=>{'use strict';
if(window.__PB_LIST_BLOK_MOUNTED__)return;window.__PB_LIST_BLOK_MOUNTED__=true;
const BASE='https://planetbintang.github.io/.L/';
const MANIFEST=BASE+'scripts/html-reic-migration-manifest.txt';
const apps=[
{name:'01 Beranda PlanetBintang',path:'',file:'index.html',kind:'APLIKASI',desc:'Pintu utama dan workspace pusat PlanetBintang.'},
{name:'02 OSMEDIA',path:'osmedia/',file:'osmedia/index.html',kind:'APLIKASI',desc:'Komponen OS, perangkat, aplikasi, sistem, dan katalog REIC.'},
{name:'03 VendorDomain',path:'vendordomain/',file:'vendordomain/index.html',kind:'APLIKASI',desc:'Workspace layanan domain dan infrastruktur.'},
{name:'04 VMDESKTOPREIC',path:'vmdesktopreic/',file:'vmdesktopreic/index.html',kind:'APLIKASI',desc:'Desktop dan lingkungan kerja REIC.'},
{name:'05 REIC Explorer',path:'osmedia/recordin/',file:'osmedia/recordin/index.html',kind:'EXPLORER',desc:'Jelajahi berkas REIC, pratinjau sumber, dan konfigurasi modul.'},
{name:'06 Dokumen',path:'dokumen/',file:'dokumen/index.html',kind:'APLIKASI',desc:'Dashboard dokumentasi dan workspace Git.'},
{name:'07 Aireber',path:'aireber/',file:'aireber/index.html',kind:'APLIKASI',desc:'Aplikasi AI Reber dan pusat fitur.'},
{name:'08 Galeri',path:'galeri/',file:'galeri/index.html',kind:'APLIKASI',desc:'Galeri media dan koleksi visual PlanetBintang.'}
];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function mount(){
 const style=document.createElement('link');style.rel='stylesheet';style.href=BASE+'shared/list-blok.css?v=20261118-shared-v1';document.head.append(style);
 const launcher=document.createElement('button');launcher.type='button';launcher.className='pb-lb-launcher';launcher.setAttribute('aria-haspopup','dialog');launcher.setAttribute('aria-expanded','false');launcher.innerHTML='<span>▦</span><b>LIST BLOK</b><small>15.000+ REIC</small>';
 const panel=document.createElement('section');panel.className='pb-lb-panel';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','List Blok PlanetBintang');
 panel.innerHTML='<header class="pb-lb-head"><div><small>PLANETBINTANG / REIC DIRECTORY</small><h2>LIST BLOK</h2><p>Aplikasi, folder, dan komponen REIC dalam satu direktori.</p></div><button type="button" class="pb-lb-close" aria-label="Tutup List Blok">×</button></header><div class="pb-lb-stats"><b id="pb-lb-total">Memuat inventaris…</b><span>Registri repository · tautan sumber</span></div><label class="pb-lb-search-label" for="pb-lb-search">Cari aplikasi, folder, atau komponen</label><input id="pb-lb-search" class="pb-lb-search" type="search" placeholder="Ketik nama menu, kode, atau jalur…"><nav class="pb-lb-tabs" aria-label="Filter List Blok"><button type="button" data-filter="all" class="active">SEMUA</button><button type="button" data-filter="apps">APLIKASI</button><button type="button" data-filter="reic">KOMPONEN REIC</button></nav><div class="pb-lb-results" id="pb-lb-results" aria-live="polite"><p class="pb-lb-loading">Memuat daftar blok…</p></div><footer class="pb-lb-footer"><span>URL dasar: <code>https://planetbintang.github.io/.L/</code></span><button type="button" id="pb-lb-more" hidden>Muat 100 berikutnya</button></footer>';
 document.body.append(launcher,panel);
 const results=panel.querySelector('#pb-lb-results'),search=panel.querySelector('#pb-lb-search'),total=panel.querySelector('#pb-lb-total'),more=panel.querySelector('#pb-lb-more');
 let records=[],filter='all',limit=100,loadingError='';
 const appRows=apps.map(x=>({...x,type:'app',title:x.name,url:BASE+x.file}));
 function show(){panel.hidden=false;launcher.setAttribute('aria-expanded','true');search.focus()}
 function hide(){panel.hidden=true;launcher.setAttribute('aria-expanded','false');launcher.focus()}
 launcher.addEventListener('click',()=>panel.hidden?show():hide());panel.querySelector('.pb-lb-close').addEventListener('click',hide);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)hide()});
 panel.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;limit=100;panel.querySelectorAll('[data-filter]').forEach(x=>x.classList.toggle('active',x===b));draw()}));
 search.addEventListener('input',()=>{limit=100;draw()});more.addEventListener('click',()=>{limit+=100;draw()});
 function draw(){
  const q=search.value.trim().toLocaleLowerCase('id');
  let rows=filter==='apps'?appRows:filter==='reic'?records:[...appRows,...records];
  if(q)rows=rows.filter(x=>(x.title+' '+x.path+' '+x.file+' '+(x.kind||'')).toLocaleLowerCase('id').includes(q));
  const shown=rows.slice(0,limit);
  results.replaceChildren(...shown.map((x,i)=>{
   const card=document.createElement('article');card.className='pb-lb-item'+(x.type==='app'?' is-app':' is-reic');
   const top=document.createElement('div');top.className='pb-lb-item-top';
   const tag=document.createElement('span');tag.className='pb-lb-tag';tag.textContent=x.type==='app'?x.kind:'REIC / '+String(x.index).padStart(5,'0');
   const serial=document.createElement('small');serial.textContent=x.type==='app'?'APLIKASI':x.source.toUpperCase();
   top.append(tag,serial);
   const title=document.createElement('h3');title.textContent=x.title;
   const path=document.createElement('code');path.textContent='/'+x.file;
   const url=document.createElement('a');url.className='pb-lb-url';url.href=x.url;url.target='_blank';url.rel='noopener';url.textContent=x.url;
   const actions=document.createElement('div');actions.className='pb-lb-actions';
   const open=document.createElement('a');open.href=x.url;open.target='_blank';open.rel='noopener';open.textContent=x.type==='app'?'BUKA APLIKASI ↗':'BUKA SUMBER REIC ↗';
   const copy=document.createElement('button');copy.type='button';copy.textContent='SALIN URL';copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(x.url);copy.textContent='TERSALIN ✓'}catch{copy.textContent='SALIN GAGAL'}});
   actions.append(open,copy);card.append(top,title,path,url,actions);return card;
  }));
  total.textContent=records.length.toLocaleString('id')+' komponen REIC · '+appRows.length+' aplikasi';
  more.hidden=shown.length>=rows.length;more.textContent='Muat 100 berikutnya ('+(rows.length-shown.length).toLocaleString('id')+' tersisa)';
  if(!shown.length)results.innerHTML='<p class="pb-lb-loading">Tidak ada hasil yang cocok.</p>';
 }
 async function load(){
  try{
   const res=await fetch(MANIFEST,{cache:'no-cache'});if(!res.ok)throw Error('HTTP '+res.status);
   const lines=(await res.text()).split(/\r?\n/);
   const unique=[...new Set(lines.map(x=>x.trim()).filter(x=>x.toLowerCase().endsWith('.reic')&&!x.startsWith('/')&&!x.split('/').includes('..')&&!x.startsWith('osmediavm/')))];
   records=unique.map((file,i)=>({type:'reic',file,path:file,title:(file.split('/').pop()||file).replace(/\.reic$/i,'').replace(/[-_]+/g,' '),source:file.split('/')[0]||'root',index:i+1,url:BASE+file}));
   draw();
  }catch(e){total.textContent='Gagal memuat inventaris REIC';results.innerHTML='<p class="pb-lb-loading">Manifest tidak dapat dibaca: '+esc(e.message)+'. Coba muat ulang halaman.</p>'}
 }
 load();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();