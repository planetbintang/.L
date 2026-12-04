(()=>{'use strict';
const $=s=>document.querySelector(s);
const clock=$('#desktopClock'),date=$('#desktopDate'),search=$('#desktopSearchInput');
function tick(){const d=new Date();if(clock)clock.textContent=d.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'});if(date)date.textContent=d.toLocaleDateString('id-ID',{weekday:'short',day:'2-digit',month:'short',year:'numeric'});}
tick();setInterval(tick,15000);
function launch(name){
 const suite=window.REICAppSuite;
 const mapped={'File Manager':'File Manager Pro','Dokumen':'Dokumen REIC','Studio & AI Global Agensi':'Code Studio','Galeri':'Image Editor','Monitor Sistem':'Monitor Sistem','Aplikasi':'Pusat Kontrol'};
 const target=mapped[name]||name;
 if(suite&&suite.apps.some(a=>a.name===target)){document.dispatchEvent(new CustomEvent('reic:launch',{detail:{name:target}}));return;}
 const old=[...document.querySelectorAll('[data-open]')].find(b=>b.dataset.open===name);
 if(old){old.click();return;}
 document.dispatchEvent(new CustomEvent('reic:launch',{detail:{name:target}}));
 const status=$('#desktopSystemStatus');if(status)status.textContent='MEMBUKA '+name.toUpperCase();
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-reic-open]');if(b)launch(b.dataset.reicOpen);});
const form=$('.desktop-search');form?.addEventListener('submit',e=>{e.preventDefault();const q=search?.value.trim();if(!q)return;const suite=window.REICAppSuite;const hit=suite?.apps.find(a=>a.name.toLocaleLowerCase('id').includes(q.toLocaleLowerCase('id')));if(hit)launch(hit.name);else{launch('Pencarian Berkas');document.dispatchEvent(new CustomEvent('reic:desktop-search',{detail:{query:q}}));}});
$('[data-reic-power]')?.addEventListener('click',()=>{if(window.REICLauncher){window.REICLauncher.showQuick('settings');window.REICLauncher.open();}else if(confirm('Muat ulang sesi VMDESKTOPREIC?'))location.reload();});
document.addEventListener('reic:launch',e=>{const status=$('#desktopSystemStatus');if(status)status.textContent='MODUL AKTIF · '+(e.detail?.name||'REIC').toUpperCase();});
})();
