/* PlanetBintang REIC · Main File Manager · HTTP Commander interaction layer */
(() => {
 'use strict';
 const $=(s,r=document)=>r.querySelector(s);
 const section=$('#fileManager'); if(!section || section.dataset.rilemanajerReady) return;
 section.dataset.rilemanajerReady='1';
 const tiles=$('#fileTiles'),toolbar=$('.fm-toolbar',section);
 if(!tiles||!toolbar)return;
 const state={selected:null,menu:null};
 const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const selectedPath=()=>state.selected||$('.file-tile.is-selected',tiles)?.title?.replace(/^\//,'').replace(/\/$/,'')||'';
 const currentRepo=()=>$('#fileRepoSelect')?.value||'planetbintang/.L';
 const currentPath=()=>$('#filePathInput')?.value||'/';
 const notify=(msg)=>{const n=$('#fileTreeStatus');if(n)n.textContent=msg;};
 const close=()=>{state.menu?.remove();state.menu=null;};
 const run=(action)=>{
  const path=selectedPath();
  if(action==='refresh'){ $('#fmGithubRepoRefresh')?.click();$('#filePathForm')?.requestSubmit();notify('Memuat ulang direktori…');}
  else if(action==='up')$('#fileUpButton')?.click();
  else if(action==='open-editor'){if($('#fileOpenEditorButton')&&!$('#fileOpenEditorButton').hidden)$('#fileOpenEditorButton').click();else notify('Pilih berkas yang dapat diedit terlebih dahulu.');}
  else if(action==='copy-path'){if(!path){notify('Pilih berkas atau folder terlebih dahulu.');return;}navigator.clipboard?.writeText('/'+path).then(()=>notify('Path disalin: /'+path)).catch(()=>notify('Path: /'+path));}
  else if(action==='download-info'){if(!path){notify('Pilih item terlebih dahulu.');return;}const item={system:'PlanetBintang REIC RILEMANAJER',repository:currentRepo(),path,folder:currentPath(),generatedAt:new Date().toISOString(),note:'Metadata snapshot; bukan salinan isi file.'};const blob=new Blob([JSON.stringify(item,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=(path.split('/').pop()||'file')+'.metadata.json';a.click();URL.revokeObjectURL(url);notify('Metadata item diunduh.');}
  else if(action==='share'){if(!path){notify('Pilih item terlebih dahulu.');return;}const url='https://github.com/'+currentRepo()+'/tree/'+path; if(navigator.share)navigator.share({title:path,text:'Path PlanetBintang REIC: /'+path,url}).catch(()=>{});else navigator.clipboard?.writeText(url).then(()=>notify('Tautan sumber disalin.'));}
  else if(action==='select-all'){tiles.querySelectorAll('.file-tile').forEach(t=>t.classList.add('is-selected'));notify('Item pada halaman ini ditandai.');}
  else if(action==='invert'){tiles.querySelectorAll('.file-tile').forEach(t=>t.classList.toggle('is-selected'));notify('Pilihan dibalik pada halaman ini.');}
  else if(action==='search'){const input=$('#fileSearchInput');input?.focus();input?.select();}
  else if(action==='new-folder'||action==='upload'||action==='rename'||action==='delete'||action==='copy'||action==='cut'||action==='paste'||action==='compress'){notify('Operasi '+action+' untuk snapshot GitHub memerlukan backend tulis terautentikasi. Snapshot saat ini bersifat baca-saja; tidak ada perubahan palsu yang dilakukan.');}
  close();
 };
 const menus=[
  ['View / edit',[['View in Browser','open-editor'],['Download metadata','download-info'],['Edit in REIC Editor','open-editor']]],
  ['Share',[['Share link','share'],['Copy path','copy-path']]],
  ['Cloud storages',[['Google Drive','cloud'],['OneDrive','cloud'],['Dropbox','cloud'],['Box','cloud'],['WebDAV','cloud']]],
  ['Download',[['Download metadata','download-info']]],
  ['New',[['New folder','new-folder'],['New file','new-folder']]],
  ['Add to favorites',[['Add current path to favorites','favorite']]],
  ['Rename',[['Rename item','rename']]],
  ['Delete',[['Delete item','delete']]],
  ['Copy',[['Copy path','copy-path']]],
  ['Cut',[['Cut item','cut']]],
  ['Compress to a Zip archive',[['Create ZIP archive','compress']]],
  ['Label',[['Blue','label'],['Green','label'],['Yellow','label'],['Red','label']]],
  ['Details',[['Show selected path','copy-path']]],
  ['Watch for modifications',[['Watch current folder','watch']]],
  ['more',[['Refresh','refresh'],['Select all','select-all'],['Invert selection','invert']]]
 ];
 function makeMenu(x,y){
  close();const menu=document.createElement('div');menu.className='reic-fm-context';menu.setAttribute('role','menu');
  menu.innerHTML=menus.map(([label,children],i)=>'<div class="reic-fm-menu-row" role="none"><button type="button" role="menuitem" data-menu="'+i+'"><span class="reic-fm-menu-icon">'+['◉','●','☁','↓','＋','★','Ⅰ','▤','▧','✂','▣','◆','ⓘ','♟','•••'][i]+'</span><span>'+safe(label)+'</span><span class="reic-fm-chevron">›</span></button><div class="reic-fm-submenu">'+children.map(([name,act])=>'<button type="button" data-action="'+safe(act)+'">'+safe(name)+'</button>').join('')+'</div></div>').join('')+'<div class="reic-fm-menu-footer"><button data-action="select-all">Select all</button><button data-action="invert">Invert selection</button></div>';
  section.append(menu);const r=section.getBoundingClientRect();menu.style.left=Math.max(8,Math.min(x-r.left,r.width-230))+'px';menu.style.top=Math.max(8,Math.min(y-r.top,r.height-360))+'px';
  menu.addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(b){run(b.dataset.action);return;}const parent=e.target.closest('[data-menu]');if(parent){const row=parent.closest('.reic-fm-menu-row');row.classList.toggle('is-open');}});
  state.menu=menu;
 }
 tiles.addEventListener('contextmenu',e=>{const tile=e.target.closest('.file-tile');if(!tile)return;e.preventDefault();tiles.querySelectorAll('.file-tile').forEach(t=>t.classList.remove('is-selected'));tile.classList.add('is-selected');state.selected=tile.title.replace(/^\//,'').replace(/\/$/,'');makeMenu(e.clientX,e.clientY);});
 tiles.addEventListener('click',e=>{const tile=e.target.closest('.file-tile');if(tile){state.selected=tile.title.replace(/^\//,'').replace(/\/$/,'');}});
 document.addEventListener('pointerdown',e=>{if(state.menu&&!state.menu.contains(e.target))close();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
 const bar=document.createElement('div');bar.className='reic-fm-commandbar';bar.innerHTML='<div class="reic-fm-brand"><b>▤ RILEMANAJER</b><span>PLANETBINTANG REIC · FILE SYSTEM</span></div><div class="reic-fm-actions"><button data-cmd="up">↑ Folder atas</button><button data-cmd="search">⌕ Cari</button><button data-cmd="refresh">↻ Segarkan</button><button data-cmd="download-info">↓ Metadata</button><button data-cmd="menu">⋯ Menu</button></div>';
 toolbar.before(bar);bar.addEventListener('click',e=>{const b=e.target.closest('[data-cmd]');if(!b)return;if(b.dataset.cmd==='menu'){const r=b.getBoundingClientRect();makeMenu(r.left,r.bottom);}else run(b.dataset.cmd);});
 const crumb=$('#fileBreadcrumbs');if(crumb){const obs=new MutationObserver(()=>{const label=crumb.textContent.trim()||'/';const old=$('.reic-fm-current-path',bar);if(old)old.textContent=label;});obs.observe(crumb,{childList:true,subtree:true,characterData:true});}
 notify('RILEMANAJER aktif · operasi navigasi, pencarian, pemilihan, berbagi path, dan ekspor metadata tersedia. Snapshot GitHub tetap baca-saja.');
 window.PB_MAIN_RILEMANAJER=Object.freeze({version:'1.0.0',openMenu:()=>makeMenu(section.getBoundingClientRect().left+80,section.getBoundingClientRect().top+120),getSelected:()=>selectedPath()});
})();
