(()=>{'use strict';
const init=()=>{
 const root=document.querySelector('.universe'),stage=document.querySelector('.desktop-stage');
 if(!root||!stage||root.dataset.reicShellV2)return;root.dataset.reicShellV2='1';
 const tools=document.createElement('nav');tools.className='reic-top-tools';tools.setAttribute('aria-label','Akses cepat sistem');
 const entries=[['📁','Folder File Manajer'],['▧','Galeri'],['▤','Perpustakaan'],['⚙','Pengaturan'],['▣','Informasi Sistem'],['⏻','Matikan']];
 entries.forEach(([icon,name])=>{const b=document.createElement('button');b.type='button';b.textContent=icon;b.title=name;b.setAttribute('aria-label',name);b.addEventListener('click',()=>{const target=document.querySelector('[data-open="'+CSS.escape(name)+'"]');if(target)target.click();else window.dispatchEvent(new CustomEvent('reic:open',{detail:{name}}));});tools.append(b);});
 root.append(tools);
 const clock=document.createElement('aside');clock.className='reic-clock-card';clock.innerHTML='<strong data-clock>--:--:--</strong><small data-date>--</small>';root.append(clock);
 const update=()=>{const d=new Date();clock.querySelector('[data-clock]').textContent=new Intl.DateTimeFormat('id-ID',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(d);clock.querySelector('[data-date]').textContent=new Intl.DateTimeFormat('id-ID',{weekday:'short',day:'2-digit',month:'short',year:'numeric'}).format(d);};
 update();setInterval(update,1000);
 const status=document.createElement('div');status.className='reic-desktop-status';status.textContent='PLANETBINTANG · REIC OS · SISTEM SIAP';root.append(status);
 const search=document.querySelector('#desktopSearchInput');
 if(search){search.placeholder='Cari aplikasi, berkas, atau pengaturan…';search.addEventListener('keydown',e=>{if(e.key==='Enter'){const q=search.value.trim().toLocaleLowerCase('id');if(!q)return;const match=[...document.querySelectorAll('[data-open]')].find(x=>x.textContent.toLocaleLowerCase('id').includes(q)||String(x.dataset.open).toLocaleLowerCase('id').includes(q));if(match)match.click();else window.dispatchEvent(new CustomEvent('reic:search',{detail:{query:search.value}}));}});}
 window.REICDesktopShell=Object.freeze({version:'2.0.0',architecture:'REIC OS',kernel:'REIC Kernel',runtime:'REIC Runtime',open:name=>window.dispatchEvent(new CustomEvent('reic:open',{detail:{name}}))});
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();