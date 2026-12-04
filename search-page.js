(() => {
  'use strict';
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = './search-page.css?v=20261031-search-clean-v10';
  document.head.append(css);

  const $ = id => document.getElementById(id);
  const searchInput=$('globalSearchInput'), startInput=$('safariStartInput');
  const topForm=$('topbarSearchForm'), topInput=$('topbarSearchInput');
  const homeForm=$('homeSearchForm'), homeInput=$('homeSearchInput');
  const mainForm=$('globalSearchForm'), startForm=$('safariStartForm');
  const results=$('safariResultsList'), resultsTitle=$('safariResultsTitle');
  const resultsCount=$('safariResultsCount'), resultsStatus=$('safariResultsStatus');

  const SOURCES = {
    registry: './data/domain-registry.nz',
    media: 'https://raw.githubusercontent.com/planetbintang/al.l/io/data.media/domain-000001.jsonl',
    wiki: 'https://en.wikipedia.org/w/api.php'
  };
  let domainRecords = null;
  let domainLoadPromise = null;
  let activeType = 'all';
  let visibleResultLimit = 12;
  let searchSequence = 0;
  const RESULT_PAGE_SIZE = 12;
  const REQUEST_TIMEOUT = 6500;
  async function fetchWithTimeout(url, options={}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);
    try { return await fetch(url, {...options, signal: controller.signal}); }
    finally { clearTimeout(timer); }
  }

  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const cleanDomain = value => String(value || '').trim().toLowerCase().replace(/^https?:\/\//,'').replace(/^www\./,'').split(/[/?#]/)[0].replace(/:\d+$/,'');
  const validDomain = value => /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(value);
  const setQuery = value => {
    [searchInput,startInput,topInput,homeInput].forEach(input => { if(input) input.value=value; });
    try { sessionStorage.setItem('pb-global-search-query',value); } catch (_) {}
  };
  function parseJsonl(text) {
    return String(text || '').split(/\r?\n/).filter(Boolean).flatMap(line => {
      try {
        const item=JSON.parse(line);
        const domain=cleanDomain(item.domain || item.name);
        if(!validDomain(domain)) return [];
        return [{domain,status:String(item.status || 'tercatat'),source:String(item.sumber || item.source || 'katalog'),shard:item.shard || null}];
      } catch (_) { return []; }
    });
  }
  async function loadDomainRecords() {
    if(domainRecords) return domainRecords;
    if(domainLoadPromise) return domainLoadPromise;
    domainLoadPromise=(async()=>{
      const tasks=await Promise.allSettled([
        fetchWithTimeout(SOURCES.registry,{cache:'force-cache'}).then(r=>{if(!r.ok)throw Error('registry HTTP '+r.status);return r.text();}),
        fetchWithTimeout(SOURCES.media,{mode:'cors',cache:'force-cache'}).then(r=>{if(!r.ok)throw Error('media HTTP '+r.status);return r.text();})
      ]);
      const merged=[];
      if(tasks[0].status==='fulfilled') merged.push(...parseJsonl(tasks[0].value));
      if(tasks[1].status==='fulfilled') merged.push(...parseJsonl(tasks[1].value));
      const seen=new Set();
      if(!merged.length && tasks.every(task=>task.status==='rejected')) throw Error('Semua sumber domain tidak dapat dimuat');
      domainRecords=merged.filter(item=>{if(seen.has(item.domain))return false;seen.add(item.domain);return true;});
      domainRecords.sources={
        registry:tasks[0].status==='fulfilled',
        media:tasks[1].status==='fulfilled',
        mediaCount:tasks[1].status==='fulfilled'?parseJsonl(tasks[1].value).length:0
      };
      return domainRecords;
    })().catch(error=>{ domainLoadPromise=null; throw error; });
    return domainLoadPromise;
  }
  function addCard({title,url,description,icon='⌕',tag='HASIL',source='',external=false}) {
    const article=document.createElement('article');
    article.className='safari-result-card';
    article.dataset.resultType = tag==='DOMAIN' || tag==='DOMAIN INPUT' ? 'domain' : tag==='REFERENSI WEB' ? 'web' : 'all';
    const mark=document.createElement('span');mark.className='safari-result-icon';mark.textContent=icon;
    const body=document.createElement('div');body.className='safari-result-body';
    const meta=document.createElement('div');meta.className='safari-result-meta';
    const type=document.createElement('span');type.className='safari-result-tag';type.textContent=tag;meta.append(type);
    if(source){const src=document.createElement('span');src.className='safari-result-source';src.textContent=source;meta.append(src);}
    const link=document.createElement('a');link.className='safari-result-link';link.href='#cari';link.dataset.internalUrl=url;link.dataset.internalTitle=title||url;link.setAttribute('role','button');link.setAttribute('aria-label','Tampilkan '+(title||url)+' di area CARI');link.textContent=title||url;
    const address=document.createElement('p');address.className='safari-result-url';address.textContent=url;
    const desc=document.createElement('p');desc.className='safari-result-description';desc.textContent=description||'Buka sumber ini untuk melihat informasi lebih lanjut.';
    body.append(meta,link,address,desc);article.append(mark,body);results.append(article);
  }
  function renderDomains(query, records) {
    const needle=query.toLowerCase();
    const matched=records.filter(item=>item.domain.includes(needle)).slice(0,60);
    matched.forEach(item=>{
      const label=item.status==='aktif'?'LABEL KATALOG: AKTIF':item.status==='tidak aktif'?'LABEL KATALOG: TIDAK AKTIF':'STATUS: '+item.status.toUpperCase();
      addCard({
        title:item.domain,
        url:'https://'+item.domain,
        description:'Entri katalog domain. Label status berasal dari data sumber dan bukan hasil pemeriksaan DNS, registrasi, atau keterjangkauan saat ini.',
        icon:'◎',
        tag:'DOMAIN',
        source:label
      });
    });
    return matched.length;
  }
  let githubPagesIndexPromise = null;
  async function loadGithubPagesIndex() {
    if (githubPagesIndexPromise) return githubPagesIndexPromise;
    githubPagesIndexPromise = fetchWithTimeout('./data/github-repositories.json', {cache:'no-cache'})
      .then(response => { if (!response.ok) throw Error('GitHub Pages index HTTP ' + response.status); return response.json(); })
      .then(data => Array.isArray(data.repositories) ? data.repositories : [])
      .catch(error => { githubPagesIndexPromise = null; throw error; });
    return githubPagesIndexPromise;
  }
  function renderGithubPages(query, repositories) {
    const needle = String(query || '').trim().toLocaleLowerCase('id');
    if (!needle) return 0;
    const matches = repositories.filter(repo => repo && typeof repo.name === 'string' &&
      (repo.name.toLocaleLowerCase('id').includes(needle) || String(repo.fullName || '').toLocaleLowerCase('id').includes(needle)));
    matches.forEach(repo => addCard({
      title: repo.fullName || ('planetbintang/' + repo.name),
      url: repo.pagesUrl || ('https://planetbintang.github.io/' + encodeURIComponent(repo.name) + '/'),
      description: 'Alamat GitHub Pages standar untuk repositori ini. Status Pages belum diverifikasi; repositori privat atau Pages yang belum diaktifkan mungkin tidak dapat diakses publik.',
      icon: '↗', tag: 'GITHUB PAGES',
      source: 'TARGET PAGES · ' + String(repo.visibility || 'visibilitas tidak diketahui').toUpperCase()
    }));
    return matches.length;
  }
  function renderDirectUrl(query) {
    const raw=/^https?:\/\//i.test(query)?query:'https://'+query;
    try {
      const parsed=new URL(raw);
      if(!validDomain(cleanDomain(parsed.hostname))) return false;
      addCard({title:parsed.hostname,url:parsed.href,description:'URL yang Anda masukkan. Kartu ini menampilkan alamat yang diberikan, bukan hasil verifikasi koneksi.',icon:'↗',tag:'URL',source:'INPUT PENGGUNA'});
      return true;
    } catch (_) { return false; }
  }
  function showInlineDestination(url,title) {
    let parsed;
    try { parsed=new URL(url,location.href); } catch (_) { return; }
    if(!['http:','https:'].includes(parsed.protocol)) return;
    let viewer=$('safariInlineViewer');
    const toolbar=document.querySelector('#searchPage .safari-toolbar');
    const resultsPage=document.querySelector('#searchPage .safari-results-page');
    if(!viewer) {
      viewer=document.createElement('section');
      viewer.id='safariInlineViewer';
      viewer.className='safari-inline-viewer';
      viewer.setAttribute('aria-live','polite');
      toolbar?.after(viewer);
    }
    viewer.replaceChildren();
    const head=document.createElement('div');head.className='safari-inline-viewer-head';
    const heading=document.createElement('div');
    const label=document.createElement('p');label.className='safari-eyebrow';label.textContent='TAMPILAN DALAM CARI · HASIL TERPILIH';
    const name=document.createElement('h2');name.textContent=title;
    const address=document.createElement('p');address.className='safari-inline-url';address.textContent=parsed.href;
    heading.append(label,name,address);
    const close=document.createElement('button');close.type='button';close.className='safari-inline-close';close.textContent='KEMBALI KE HASIL';
    close.addEventListener('click',()=>{
      viewer.hidden=true;viewer.replaceChildren();
      document.querySelector('#searchPage')?.classList.remove('safari-viewer-active');
      if(resultsPage) resultsPage.hidden=false;
      applyResultLimit();
    });
    head.append(heading,close);
    const note=document.createElement('p');note.className='safari-inline-note';
    note.textContent='Hanya hasil yang Anda pilih sedang ditampilkan. Jika situs tujuan melarang iframe, kontennya mungkin tidak dapat dimuat di dalam CARI.';
    const frame=document.createElement('iframe');
    frame.className='safari-inline-frame';
    frame.title='Tampilan '+title+' di dalam halaman CARI';
    frame.loading='eager';frame.referrerPolicy='strict-origin-when-cross-origin';
    frame.allow='clipboard-read; clipboard-write; fullscreen';
    frame.src=parsed.href;
    viewer.append(head,note,frame);
    viewer.hidden=false;
    if(resultsPage) resultsPage.hidden=true;
    document.querySelector('#searchPage')?.classList.add('safari-viewer-active');
    viewer.scrollIntoView({behavior:'smooth',block:'start'});
  }
  async function renderWiki(query) {
    const url=SOURCES.wiki+'?action=query&list=search&srsearch='+encodeURIComponent(query)+'&format=json&origin=*&srlimit=40';
    const response=await fetchWithTimeout(url);
    if(!response.ok) throw Error('Wikipedia unavailable: HTTP '+response.status);
    const data=await response.json();
    const items=data?.query?.search||[];
    items.forEach(item=>{
      const title=item.title||'Referensi Wikipedia';
      const href='https://en.wikipedia.org/wiki/'+encodeURIComponent(title.replace(/ /g,'_'));
      const summary=String(item.snippet||'').replace(/<[^>]*>/g,' ').replace(/&quot;/g,'"').replace(/&#039;/g,"'");
      addCard({title,url:href,description:summary||'Artikel referensi dari Wikipedia.',icon:'W',tag:'REFERENSI WEB',source:'WIKIPEDIA'});
    });
    return items.length;
  }
  function updateActiveType(type) {
    activeType=type;
    document.querySelectorAll('[data-search-type]').forEach(el=>{
      const active=el.dataset.searchType===type;
      el.classList.toggle('is-active',active);
      el.setAttribute('aria-pressed',String(active));
    });
  }
  async function runSearch(value,type=activeType) {
    const query=String(value||'').trim();
    if(!query||!results) return;
    const requestId=++searchSequence;
    const viewer=$('safariInlineViewer');
    if(viewer){viewer.hidden=true;viewer.replaceChildren();}
    document.querySelector('#searchPage')?.classList.remove('safari-viewer-active');
    const resultsPage=document.querySelector('#searchPage .safari-results-page');
    if(resultsPage) resultsPage.hidden=false;
    setQuery(query);
    if(location.hash!=='#cari') location.hash='#cari';
    updateActiveType(type);
    results.replaceChildren();
    visibleResultLimit=RESULT_PAGE_SIZE;
    resultsTitle.textContent='HASIL UNTUK “'+query.toLocaleUpperCase('id')+'”';
    resultsCount.textContent='MEMUAT';
    resultsStatus.textContent='Menghubungkan registri .NZ dan katalog domain AL.L…';
    const explicitUrl=query.toLowerCase().startsWith('http://')||query.toLowerCase().startsWith('https://')||query.toLowerCase().startsWith('www.')||/[/?#]/.test(query);
    const direct=explicitUrl?renderDirectUrl(query):false;
    if(direct) {
      resultsStatus.textContent='URL ditampilkan dari input Anda. Tidak ada pemeriksaan DNS atau status live yang dilakukan.';
      resultsCount.textContent='1 HASIL'; applyResultLimit(); return;
    }
    const domainTask=type==='web'?Promise.resolve(Object.assign([],{sources:{registry:false,media:false,mediaCount:0}})):loadDomainRecords();
    const wikiTask=(type==='all'||type==='web')?renderWiki(query):Promise.resolve(0);
    const pagesTask=loadGithubPagesIndex();
    const settled=await Promise.allSettled([domainTask,wikiTask,pagesTask]);
    if(requestId!==searchSequence)return;
    const records=settled[0].status==='fulfilled'?settled[0].value:Object.assign([],{sources:{registry:false,media:false,mediaCount:0}});
    const webCount=settled[1].status==='fulfilled'?settled[1].value:0;
    const pageRepos=settled[2].status==='fulfilled'?settled[2].value:[];
    const pagesCount=renderGithubPages(query,pageRepos);
    let domainCount=0;
    if(type!=='web') domainCount=renderDomains(query,records);
    if(!domainCount&&type!=='web'&&validDomain(cleanDomain(query))) {
      addCard({title:cleanDomain(query),url:'https://'+cleanDomain(query),description:'Nama domain dikenali dari input, tetapi belum ditemukan pada shard katalog yang tersedia. Ini bukan verifikasi DNS atau status registrasi.',icon:'◎',tag:'DOMAIN INPUT',source:'BELUM ADA DI KATALOG'});
      domainCount=1;
    }
    if(requestId!==searchSequence)return;
    const sourceNames=[records.sources.registry?'.NZ REGISTRY':'REGISTRY TIDAK TERSEDIA',records.sources.media?'AL.L DATA.MEDIA':'DATA.MEDIA TIDAK TERSEDIA'];
    if(domainCount||webCount||pagesCount) resultsStatus.textContent='Selesai. Hasil domain, referensi web, dan target GitHub Pages ditampilkan. Status aktif Pages belum diverifikasi.';
    else if((type==='all'||type==='web')&&settled[1].status==='rejected') resultsStatus.textContent='Referensi web tidak tersedia atau melewati batas waktu. Coba lagi.';
    else resultsStatus.textContent='Tidak ada kecocokan pada sumber data yang tersedia. Coba kata kunci lain.';
    resultsCount.textContent=(domainCount+webCount+pagesCount)+' HASIL';
    const sources=document.createElement('p');sources.className='safari-source-footnote';sources.textContent='SUMBER DATA: '+sourceNames.join(' · ')+' · '+records.length+' ENTRI DOMAIN · '+pageRepos.length+' REPOSITORI GITHUB DALAM INDEKS ('+pagesCount+' COCOK). URL PAGES MERUPAKAN TARGET STANDAR, BUKAN VERIFIKASI STATUS AKTIF.';
    results.append(sources); applyResultLimit();
  }
  function applyResultLimit() {
    if(!results) return;
    const cards=[...results.querySelectorAll('.safari-result-card')];
    const eligible=cards.filter(card=>activeType==='all'||card.dataset.resultType===activeType);
    cards.forEach(card=>{card.hidden=true;});
    eligible.forEach((card,index)=>{card.hidden=index>=visibleResultLimit;});
    let more=$('safariLoadMore');
    if(!more){
      more=document.createElement('button');
      more.id='safariLoadMore';more.type='button';more.className='safari-load-more';
      more.textContent='MUAT LEBIH BANYAK HASIL';
      results.after(more);
      more.addEventListener('click',()=>{
        visibleResultLimit+=RESULT_PAGE_SIZE;
        applyResultLimit();
      });
    }
    more.hidden=eligible.length<=visibleResultLimit;
    more.textContent='TAMPILKAN '+Math.min(RESULT_PAGE_SIZE,Math.max(0,eligible.length-visibleResultLimit))+' HASIL BERIKUTNYA';
  }
  results?.addEventListener('click',event=>{
    const link=event.target.closest('a[data-internal-url]');
    if(!link) return;
    event.preventDefault();
    const card=link.closest('.safari-result-card');
    const title=link.dataset.internalTitle||link.textContent;
    results.querySelectorAll('.safari-result-card').forEach(item=>{item.hidden=item!==card;});
    resultsStatus.textContent='MENAMPILKAN HASIL TERPILIH: '+title;
    showInlineDestination(link.dataset.internalUrl,title);
  });
  function sync(source,target){if(source&&target)source.addEventListener('input',()=>{target.value=source.value;});}
  sync(searchInput,startInput);sync(startInput,searchInput);sync(topInput,searchInput);sync(homeInput,searchInput);sync(topInput,homeInput);sync(homeInput,topInput);
  [mainForm,startForm].forEach(form=>form?.addEventListener('submit',event=>{event.preventDefault();runSearch((form===mainForm?searchInput:startInput)?.value);}));
  [topForm,homeForm].forEach(form=>form?.addEventListener('submit',event=>{event.preventDefault();runSearch((form===topForm?topInput:homeInput)?.value,'all');}));
  document.querySelectorAll('[data-search-type]').forEach(link=>link.addEventListener('click',event=>{
    event.preventDefault();
    const query=searchInput?.value.trim()||startInput?.value.trim()||'';
    if(!query){searchInput?.focus();return;}
    runSearch(query,link.dataset.searchType||'all');
  }));
  try {const saved=sessionStorage.getItem('pb-global-search-query');if(saved)setQuery(saved);}catch(_){}
  [searchInput,startInput].forEach(input=>input?.addEventListener('input',()=>setQuery(input.value)));
  if(location.hash==='#cari'&&searchInput)searchInput.setAttribute('aria-label','Cari domain, URL, dan referensi web dari registri PlanetBintang');
})();