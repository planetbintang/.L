(()=>{'use strict';
const API='https://api.github.com',OWNER='planetbintang';
const headers={'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'};
const configured=()=>String(document.querySelector('meta[name="reic-api-base"]')?.content||'').trim().replace(/\/$/,'');
async function request(path,options={}){
 const base=configured();
 if(base)return fetch(base+path,options);
 if(path.startsWith('/api/reic/github/tree')){
  const q=new URLSearchParams(path.split('?')[1]||'');
  const repo=q.get('repo')||'';const ref=q.get('ref')||'main';const item=q.get('path')||'';
  if(!/^[A-Za-z0-9_.-]+$/.test(repo))return new Response(JSON.stringify({message:'Nama repositori tidak valid'}),{status:400,headers:{'Content-Type':'application/json'}});
  const url=API+'/repos/'+encodeURIComponent(OWNER)+'/'+encodeURIComponent(repo)+'/contents/'+item.split('/').map(encodeURIComponent).join('/')+'?ref='+encodeURIComponent(ref);
  return fetch(url,{...options,headers:{...headers,...(options.headers||{})}});
 }
 return fetch(path,options);
}
async function search(query){return {results:[],total:0,sources:['GitHub Pages static fallback'],query:String(query||'')};}
window.REIC_IO=Object.freeze({request,search,mode:configured()?'backend':'github-pages-public-fallback',base:configured});
})();
