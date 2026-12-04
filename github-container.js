(() => {
  const panel = document.getElementById('pbGithubPanel');
  const trigger = document.getElementById('pbGithubOpen');
  if (!panel || !trigger) return;
  const repoInput = document.getElementById('pbgRepo');
  const refInput = document.getElementById('pbgRef');
  const loadButton = document.getElementById('pbgLoad');
  const list = document.getElementById('pbgList');
  const preview = document.getElementById('pbgPreview');
  const crumbs = document.getElementById('pbgCrumbs');
  const status = document.getElementById('pbgStatus');
  let repo = 'planetbintang/.L', ref = 'io', path = '';
  const api = (p='') => 'https://api.github.com/repos/' + repo.split('/').map(encodeURIComponent).join('/') + '/contents/' + p.split('/').filter(Boolean).map(encodeURIComponent).join('/') + '?ref=' + encodeURIComponent(ref);
  const say = (s, bad=false) => { status.textContent=s; status.className=bad?'pbg-error':'pbg-meta'; };
  const button = (label, fn) => { const b=document.createElement('button'); b.type='button'; b.textContent=label; b.addEventListener('click',fn); return b; };
  function renderCrumbs(){
    crumbs.replaceChildren(button(repo,()=>{path='';browse();}));
    let built='';
    path.split('/').filter(Boolean).forEach(part=>{built=built?built+'/'+part:part; const target=built; crumbs.append(' / ',button(part,()=>{path=target;browse();}));});
  }
  async function browse(){
    repo=repoInput.value.trim().replace(/^https?:\/\/github\.com\//,'').replace(/\.git$/,'').replace(/\/$/,'');
    ref=refInput.value.trim()||'main';
    if(repo.split('/').length!==2){say('Format repositori harus pemilik/nama.',true);return;}
    renderCrumbs(); list.replaceChildren(); preview.textContent='Pilih berkas untuk melihat isinya.';
    say('Memuat '+repo+(path?'/'+path:'')+' …');
    try{
      const res=await fetch(api(path),{headers:{Accept:'application/vnd.github+json'}});
      if(!res.ok) throw new Error(res.status===404?'Repositori, cabang, atau path tidak ditemukan.':res.status===403?'Batas permintaan API GitHub tercapai. Coba lagi nanti.':'GitHub API: '+res.status);
      const data=await res.json();
      if(!Array.isArray(data)){await showFile(data);return;}
      data.sort((a,b)=>(a.type===b.type?0:a.type==='dir'?-1:1)||a.name.localeCompare(b.name));
      data.forEach(item=>{
        const b=button((item.type==='dir'?'📁 ':'📄 ')+item.name,()=>{
          if(item.type==='dir'){path=path?path+'/'+item.name:item.name;browse();}
          else showFile(item);
        });
        b.className='pbg-item'; list.append(b);
      });
      say(data.length+' item · '+repo+' · '+ref);
    }catch(e){say(e.message,true);}
  }
  async function showFile(item){
    say('Membaca '+item.path+' …');
    try{
      const res=await fetch(item.url,{headers:{Accept:'application/vnd.github+json'}});
      if(!res.ok) throw new Error('Tidak dapat membaca berkas: '+res.status);
      const file=await res.json();
      let content='';
      if(file.encoding==='base64'&&file.content){
        const bytes=Uint8Array.from(atob(file.content.replace(/\s/g,'')),c=>c.charCodeAt(0));
        content=new TextDecoder().decode(bytes);
      } else if(file.download_url){
        const raw=await fetch(file.download_url); content=await raw.text();
      } else content='Pratinjau tidak tersedia untuk berkas ini.';
      preview.textContent=content.slice(0,250000)+(content.length>250000?'\n\n[Pratinjau dipotong pada 250 KB karakter.]':'');
      say('Berkas: '+item.path+' · '+(item.size||content.length)+' byte');
    }catch(e){say(e.message,true);}
  }
  trigger.addEventListener('click',()=>{
    panel.classList.add('is-active');
    document.querySelector('.safari-search-hero')?.setAttribute('hidden','');
    document.querySelector('.safari-results')?.setAttribute('hidden','');
    document.querySelector('.safari-search-caption')?.setAttribute('hidden','');
    browse();
  });
  loadButton.addEventListener('click',()=>{path='';browse();});
  repoInput.addEventListener('keydown',e=>{if(e.key==='Enter'){path='';browse();}});
  refInput.addEventListener('keydown',e=>{if(e.key==='Enter'){path='';browse();}});
  document.getElementById('pbgHome').addEventListener('click',()=>{path='';browse();});
  document.getElementById('pbgBack').addEventListener('click',()=>{path=path.split('/').filter(Boolean).slice(0,-1).join('/');browse();});
})();