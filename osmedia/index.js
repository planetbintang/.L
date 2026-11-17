(()=>{'use strict';
const $=s=>document.querySelector(s),grid=$('#grid'),q=$('#q'),count=$('#count'),heading=$('#heading');
let all=[],filter='all',visible=60;
const labels={core150:'150 komponen inti',osmedia1500:'1.500+ komponen sistem',all:'16.347+ komponen REIC aktif'};
const glyphs=['◈','⌘','▦','⌕','✧','◇','⌂','▤','◉','⊞','↗','⚙'];
const groupOf=file=>file.split('/')[0]||'root';
const titleOf=file=>(file.split('/').pop()||file).replace(/\.reic$/i,'').replace(/index$/i,'').replace(/[-_]+/g,' ').replace(/\b\w/g,c=>c.toLocaleUpperCase('id'));
function selectedRows(){
 const term=q.value.trim().toLocaleLowerCase('id');
 let rows=all;
 if(filter==='core150')rows=all.filter(x=>x.source==='aktif').slice(0,150);
 else if(filter==='osmedia1500')rows=all.filter(x=>x.source==='aktif').slice(0,1500);
 if(term)rows=rows.filter(x=>(x.file+' '+x.title+' '+x.source).toLocaleLowerCase('id').includes(term));
 return rows;
}
function draw(){
 const rows=selectedRows(),shown=rows.slice(0,visible);
 grid.replaceChildren(...shown.map((x,i)=>{
  const a=document.createElement('article');a.className='feature';
  const h=document.createElement('div');h.className='feature-head';
  const id=document.createElement('small');id.textContent=x.source.toUpperCase()+' · '+String(all.indexOf(x)+1).padStart(5,'0');
  const icon=document.createElement('span');icon.className='feature-icon';icon.textContent=glyphs[i%glyphs.length];
  h.append(id,icon);
  const title=document.createElement('strong');title.textContent=x.title;
  const p=document.createElement('p');p.textContent='Definisi REIC dari registri repository. Buka berkas sumber untuk melihat antarmuka dan kode modul.';
  const foot=document.createElement('div');foot.className='feature-foot';
  const group=document.createElement('span');group.textContent=x.file;
  const open=document.createElement('a');open.href='./recordin/index.html#'+encodeURIComponent(x.file);open.textContent='BUKA REIC ↗';
  foot.append(group,open);a.append(h,title,p,foot);return a;
 }));
 count.textContent=rows.length.toLocaleString('id')+' entri registri · tampil '+shown.length.toLocaleString('id')+' · '+all.length.toLocaleString('id')+' berkas aktif';
 heading.textContent=labels[filter]||labels.all;
 const more=$('#load-more');if(more){more.hidden=shown.length>=rows.length;more.textContent='Muat 60 komponen berikutnya ('+(rows.length-shown.length).toLocaleString('id')+' tersisa)'}
 document.querySelectorAll('[data-filter]').forEach(b=>{const active=b.dataset.filter===filter;b.classList.toggle('selected',active);b.classList.toggle('active',active)});
}
function setFilter(f){filter=f;visible=60;draw();$('#catalog').scrollIntoView({behavior:'smooth',block:'start'})}
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>setFilter(b.dataset.filter)));
q?.addEventListener('input',()=>{visible=60;draw()});
$('#load-more')?.addEventListener('click',()=>{visible+=60;draw()});
$('#hero-search-form')?.addEventListener('submit',e=>{e.preventDefault();visible=60;draw();$('#catalog')?.scrollIntoView({behavior:'smooth'})});
async function loadCatalog(){
 const response=await fetch('../scripts/html-reic-migration-manifest.txt',{cache:'no-cache'});
 if(!response.ok)throw Error('Daftar REIC HTTP '+response.status);
 const txt=await response.text();
 const files=[...new Set(txt.split(/\r?\n/).map(s=>s.trim()).filter(s=>s.toLowerCase().endsWith('.reic')&&!s.startsWith('/')&&!s.split('/').includes('..')))];
 all=files.filter(file=>groupOf(file)!=='osmediavm').map(file=>({file,title:titleOf(file),source:groupOf(file),type:'reic'}));
 draw();
}
loadCatalog().catch(e=>{count.textContent='Katalog gagal dimuat: '+e.message;grid.replaceChildren()});

const appBlocks=[
 {name:'Beranda PlanetBintang',folder:'',file:'index.html',category:'Portal utama',description:'Pintu masuk utama seluruh sistem PlanetBintang.'},
 {name:'OSMEDIA',folder:'osmedia/',file:'osmedia/index.html',category:'Komponen OS & Sistem',description:'Katalog komponen OS, perangkat, aplikasi, dan REIC.'},
 {name:'VendorDomain',folder:'vendordomain/',file:'vendordomain/index.html',category:'Domain & Infrastruktur',description:'Workspace pengelolaan domain dan modul VendorDomain.'},
 {name:'VMDESKTOPREIC',folder:'vmdesktopreic/',file:'vmdesktopreic/index.html',category:'Desktop REIC',description:'Lingkungan desktop REIC.'},
 {name:'REIC Explorer',folder:'osmedia/recordin/',file:'osmedia/recordin/index.html',category:'Explorer & List Blok',description:'Jelajahi dan buka berkas sumber REIC.'},
 {name:'Dokumen',folder:'dokumen/',file:'dokumen/index.html',category:'Dokumentasi',description:'Pusat tampilan dokumen.'},
 {name:'Aireber',folder:'aireber/',file:'aireber/index.html',category:'Aplikasi',description:'Halaman aplikasi Aireber.'},
 {name:'Galeri',folder:'galeri/',file:'galeri/index.html',category:'Media',description:'Galeri media PlanetBintang.'}
];
function renderListBlok(){
 const root=$('#list-blok-grid'),search=$('#list-blok-search'),counter=$('#list-blok-count');
 if(!root)return;
 const term=(search?.value||'').trim().toLocaleLowerCase('id');
 const rows=appBlocks.filter(x=>(x.name+' '+x.folder+' '+x.file+' '+x.category).toLocaleLowerCase('id').includes(term));
 const base='https://planetbintang.github.io/.L/';
 root.replaceChildren(...rows.map((item,i)=>{
  const card=document.createElement('article');card.className='list-blok-card';
  const top=document.createElement('div');top.className='list-blok-card-top';
  const num=document.createElement('span');num.className='list-blok-number';num.textContent=String(i+1).padStart(2,'0');
  const category=document.createElement('small');category.textContent=item.category.toUpperCase();
  top.append(num,category);
  const title=document.createElement('h3');title.textContent=item.name;
  const desc=document.createElement('p');desc.textContent=item.description;
  const folder=document.createElement('code');folder.className='list-blok-path';folder.textContent='/'+item.folder;
  const url=document.createElement('a');url.className='list-blok-url';url.href=base+item.file;url.target='_blank';url.rel='noopener';url.textContent=base+item.file;
  const actions=document.createElement('div');actions.className='list-blok-actions';
  const open=document.createElement('a');open.className='list-blok-open';open.href=base+item.file;open.target='_blank';open.rel='noopener';open.textContent='BUKA APLIKASI ↗';
  const copy=document.createElement('button');copy.type='button';copy.textContent='SALIN URL';
  copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(base+item.file);copy.textContent='TERSALIN ✓';setTimeout(()=>copy.textContent='SALIN URL',1600)}catch{copy.textContent='SALIN GAGAL'}});
  actions.append(open,copy);card.append(top,title,desc,folder,url,actions);return card;
 }));
 counter.textContent=rows.length+' / '+appBlocks.length+' aplikasi dan folder';
}
$('#list-blok-search')?.addEventListener('input',renderListBlok);
renderListBlok();

})();