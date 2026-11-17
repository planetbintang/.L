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
 if(filter==='core150')rows=all.filter(x=>x.source==='osmediavm').slice(0,150);
 else if(filter==='osmedia1500')rows=all.filter(x=>x.source==='osmediavm');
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
 count.textContent=rows.length.toLocaleString('id')+' entri registri'+(rows.length>shown.length?' · tampil '+shown.length.toLocaleString('id'):'')+' · '+all.length.toLocaleString('id')+' berkas terdaftar';
 heading.textContent=labels[filter]||labels.all;
 let more=$('#load-more');
 if(more){more.hidden=shown.length>=rows.length;more.textContent='Muat 60 komponen berikutnya ('+(rows.length-shown.length).toLocaleString('id')+' tersisa)'}
 document.querySelectorAll('[data-filter]').forEach(b=>{const active=b.dataset.filter===filter;b.classList.toggle('selected',active);b.classList.toggle('active',active);});
}
function setFilter(f){filter=f;visible=60;draw();$('#catalog').scrollIntoView({behavior:'smooth',block:'start'});}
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
 const hash=decodeURIComponent(location.hash.slice(1));
 if(hash){const target=all.find(x=>x.file===hash);if(target){q.value=target.title;filter='all';draw()}}
}
loadCatalog().catch(e=>{count.textContent='Katalog gagal dimuat: '+e.message;grid.replaceChildren()});
})();