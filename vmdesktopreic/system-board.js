(()=>{'use strict';
const stage=document.querySelector('.desktop-stage');
if(!stage||stage.querySelector('.reic-system-board'))return;
const groups=[
{key:'desktop',title:'MESIN DESKTOP',icon:'▣',apps:[['Beranda','⌂'],['File Manager','▱'],['Pengaturan','⚙'],['Monitor Sistem','◉'],['Terminal Shell','>_'],['Aplikasi','▦']]},
{key:'web',title:'WEB & BROWSER',icon:'◎',apps:[['Browser','◎'],['REIC Browser','◉'],['Pencarian REIC','⌕'],['Email Client','✉'],['Unduhan','↓']]},
{key:'runtime',title:'RUNTIME BOARD · APLIKASI UTAMA',icon:'⌘',apps:[['REIC Explorer','★'],['OS MEDIA VM','▦'],['Konfigurasi Infrastruktur','⚙'],['Host Lokal REIC','⌂'],['VendorDomain','◇'],['Pusat Kontrol','◈']]},
{key:'process',title:'MODAL KOMPONEN & PROCESS DIALOG',icon:'▤',apps:[['Pengelola Proses','⌘'],['Pusat Notifikasi','◉'],['Layanan Sistem','⚙'],['Integrity Checker','✓'],['Audit Log','▤']]},
{key:'files',title:'PROCESSOR FILEMANAJER',icon:'▱',apps:[['File Manager Pro','▱'],['REIC Explorer Pro','★'],['Pencarian Berkas','⌕'],['Pengelola Arsip','▤'],['Backup Center','◫']]}
];
const root=document.createElement('section');root.className='reic-system-board';root.setAttribute('aria-label','Papan aplikasi utama VMDESKTOPREIC');
root.innerHTML='<div class="reic-board-heading"><div><h2>VMDESKTOPREIC · SYSTEM BOARD</h2><p>Mesin desktop · Web & browser · Runtime · Process dialog · File processor</p></div><div class="reic-board-capacity">TARGET INDEKS SISTEM: 1.800.000+ FILE</div></div><nav class="reic-board-categories" aria-label="Kategori aplikasi">'+groups.map((g,i)=>'<button type="button" data-category="'+g.key+'" aria-pressed="'+(i===0?'true':'false')+'">'+g.title+'</button>').join('')+'<button type="button" data-category="all" aria-pressed="false">SEMUA SISTEM</button></nav><div class="reic-board-groups"></div><div class="reic-board-status" role="status"><span>Runtime siap · pilih aplikasi untuk membuka modul</span><span>Kapasitas indeks target; jumlah berkas aktual mengikuti repositori</span></div>';
stage.append(root);
const search=document.querySelector('#desktopSearchInput');
const searchButton=document.querySelector('.desktop-search button');
const groupsHost=root.querySelector('.reic-board-groups');
let active='all',term='';
const normalize=s=>String(s||'').toLocaleLowerCase('id');
function render(){
 const visible=groups.filter(g=>(active==='all'||active===g.key)&&g.apps.some(a=>!term||normalize(a[0]).includes(term)||normalize(g.title).includes(term)));
 groupsHost.innerHTML='';
 if(!visible.length){groupsHost.innerHTML='<div class="reic-board-empty">Tidak ditemukan aplikasi yang cocok. Coba kata kunci lain.</div>';return;}
 visible.forEach(g=>{
  const section=document.createElement('section');section.className='reic-board-group';section.dataset.group=g.key;
  const apps=g.apps.filter(a=>!term||normalize(a[0]).includes(term)||normalize(g.title).includes(term));
  section.innerHTML='<h3>'+g.title+'</h3><div class="reic-board-apps">'+apps.map(a=>'<button type="button" class="reic-board-app" data-app="'+a[0].replace(/&/g,'&amp;').replace(/"/g,'&quot;')+'"><i aria-hidden="true">'+a[1]+'</i><span>'+a[0]+'</span></button>').join('')+'</div>';
  groupsHost.append(section);
 });
}
function runSearch(){term=normalize(search?.value.trim());render();if(search)search.focus();}
root.querySelector('.reic-board-categories').addEventListener('click',e=>{const b=e.target.closest('[data-category]');if(!b)return;active=b.dataset.category;root.querySelectorAll('[data-category]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render();});
groupsHost.addEventListener('click',e=>{
 const b=e.target.closest('[data-app]');if(!b)return;
 const name=b.dataset.app;
 const status=root.querySelector('.reic-board-status span');
 if(name==='REIC Browser'){document.dispatchEvent(new CustomEvent('reic:launch',{detail:{name:'REIC Browser'}}));status.textContent='Membuka REIC Browser…';return;}
 const mapped=name==='OS MEDIA VM'?'List Blok':name;
 const suite=window.REICAppSuite;
 if(suite&&suite.apps.some(app=>app.name===mapped)){document.dispatchEvent(new CustomEvent('reic:launch',{detail:{name:mapped}}));status.textContent='Membuka aplikasi: '+mapped;return;}
 const api=window.PB_REIC;
 if(api&&typeof api.openApp==='function'){api.openApp(mapped);status.textContent='Permintaan aplikasi: '+mapped;return;}
 document.dispatchEvent(new CustomEvent('reic:launch',{detail:{name:mapped}}));
 status.textContent='Permintaan aplikasi: '+mapped;
});
search?.addEventListener('input',()=>{term=normalize(search.value.trim());active='all';root.querySelectorAll('[data-category]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.category==='all')));render();});
searchButton?.addEventListener('click',runSearch);
search?.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();runSearch();}});
render();
})();