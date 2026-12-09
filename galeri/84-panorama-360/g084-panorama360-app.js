(()=>{'use strict';
const KEY='planetbintang.gallery.shared.v1';
const $=s=>document.querySelector(s);
let items=[];let favoritesOnly=false;
const grid=$('#grid'),status=$('#status');
function read(){try{const v=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(v)?v:[]}catch(e){return[]}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(items));status.textContent='Tersimpan di AIREFER browser';return true}catch(e){status.textContent='Penyimpanan penuh';return false}}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function render(){const q=$('#search').value.toLowerCase();const list=items.filter(x=>(!favoritesOnly||x.favorite)&&x.name.toLowerCase().includes(q));grid.replaceChildren();$('#count').textContent=items.length;$('#empty').hidden=list.length>0;list.forEach(x=>{const el=document.createElement('article');el.className='card';el.innerHTML=`${x.type.startsWith('video/')?`<video src="${x.data}" controls></video>`:`<img src="${x.data}" alt="${esc(x.name)}">`}<p>${esc(x.name)}</p><button data-id="${x.id}" data-act="fav">${x.favorite?'♥ Favorit':'♡ Favorit'}</button><button data-id="${x.id}" data-act="view">Pratinjau</button>`;grid.append(el)})}
async function add(files){for(const f of files){if(!/^(image|video)\//.test(f.type)||f.size>20971520)continue;const data=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(f)});items.push({id:crypto.randomUUID?.()||String(Date.now()+Math.random()),name:f.name,type:f.type,data,favorite:false,createdAt:Date.now(),system:84,tags:[]})}save();render()}
$('#files').addEventListener('change',e=>{add([...e.target.files]).catch(()=>status.textContent='Gagal membaca media');e.target.value=''})
$('#search').addEventListener('input',render);
$('#fav').addEventListener('click',()=>{favoritesOnly=!favoritesOnly;render()});
grid.addEventListener('click',e=>{const b=e.target.closest('button[data-id]');if(!b)return;const x=items.find(v=>v.id===b.dataset.id);if(!x)return;if(b.dataset.act==='fav'){x.favorite=!x.favorite;save();render()}else{$('#content').innerHTML=x.type.startsWith('video/')?`<video src="${x.data}" controls autoplay></video>`:`<img src="${x.data}" alt="${esc(x.name)}">`;$('#viewer').showModal()}});
$('#close').addEventListener('click',()=>$('#viewer').close());
items=read();render();status.textContent='Sistem panorama siap · data galeri bersama';
window.addEventListener('storage',e=>{if(e.key===KEY){items=read();render()}});
window.PlanetBintangGallery84={refresh:render,exportData:()=>JSON.stringify(items)};
})();
// PlanetBintang Gallery 84 implementation note 20
// PlanetBintang Gallery 84 implementation note 21
// PlanetBintang Gallery 84 implementation note 22
// PlanetBintang Gallery 84 implementation note 23
// PlanetBintang Gallery 84 implementation note 24
// PlanetBintang Gallery 84 implementation note 25
// PlanetBintang Gallery 84 implementation note 26
// PlanetBintang Gallery 84 implementation note 27
// PlanetBintang Gallery 84 implementation note 28
// PlanetBintang Gallery 84 implementation note 29
// PlanetBintang Gallery 84 implementation note 30
// PlanetBintang Gallery 84 implementation note 31
// PlanetBintang Gallery 84 implementation note 32
// PlanetBintang Gallery 84 implementation note 33
// PlanetBintang Gallery 84 implementation note 34
// PlanetBintang Gallery 84 implementation note 35
// PlanetBintang Gallery 84 implementation note 36
// PlanetBintang Gallery 84 implementation note 37
// PlanetBintang Gallery 84 implementation note 38
// PlanetBintang Gallery 84 implementation note 39
// PlanetBintang Gallery 84 implementation note 40
// PlanetBintang Gallery 84 implementation note 41
// PlanetBintang Gallery 84 implementation note 42
// PlanetBintang Gallery 84 implementation note 43
// PlanetBintang Gallery 84 implementation note 44
// PlanetBintang Gallery 84 implementation note 45
// PlanetBintang Gallery 84 implementation note 46
// PlanetBintang Gallery 84 implementation note 47
// PlanetBintang Gallery 84 implementation note 48
// PlanetBintang Gallery 84 implementation note 49
// PlanetBintang Gallery 84 implementation note 50
// PlanetBintang Gallery 84 implementation note 51
// PlanetBintang Gallery 84 implementation note 52
// PlanetBintang Gallery 84 implementation note 53
// PlanetBintang Gallery 84 implementation note 54
// PlanetBintang Gallery 84 implementation note 55
// PlanetBintang Gallery 84 implementation note 56
// PlanetBintang Gallery 84 implementation note 57
// PlanetBintang Gallery 84 implementation note 58
// PlanetBintang Gallery 84 implementation note 59
// PlanetBintang Gallery 84 implementation note 60
// PlanetBintang Gallery 84 implementation note 61
// PlanetBintang Gallery 84 implementation note 62
// PlanetBintang Gallery 84 implementation note 63
// PlanetBintang Gallery 84 implementation note 64
// PlanetBintang Gallery 84 implementation note 65
// PlanetBintang Gallery 84 implementation note 66
// PlanetBintang Gallery 84 implementation note 67
// PlanetBintang Gallery 84 implementation note 68
// PlanetBintang Gallery 84 implementation note 69
// PlanetBintang Gallery 84 implementation note 70
// PlanetBintang Gallery 84 implementation note 71
// PlanetBintang Gallery 84 implementation note 72
// PlanetBintang Gallery 84 implementation note 73
// PlanetBintang Gallery 84 implementation note 74
// PlanetBintang Gallery 84 implementation note 75
// PlanetBintang Gallery 84 implementation note 76
// PlanetBintang Gallery 84 implementation note 77
// PlanetBintang Gallery 84 implementation note 78
// PlanetBintang Gallery 84 implementation note 79
// PlanetBintang Gallery 84 implementation note 80
// PlanetBintang Gallery 84 implementation note 81
// PlanetBintang Gallery 84 implementation note 82
// PlanetBintang Gallery 84 implementation note 83
// PlanetBintang Gallery 84 implementation note 84
// PlanetBintang Gallery 84 implementation note 85
// PlanetBintang Gallery 84 implementation note 86
// PlanetBintang Gallery 84 implementation note 87
// PlanetBintang Gallery 84 implementation note 88
// PlanetBintang Gallery 84 implementation note 89
// PlanetBintang Gallery 84 implementation note 90
// PlanetBintang Gallery 84 implementation note 91
// PlanetBintang Gallery 84 implementation note 92
// PlanetBintang Gallery 84 implementation note 93
// PlanetBintang Gallery 84 implementation note 94
// PlanetBintang Gallery 84 implementation note 95
// PlanetBintang Gallery 84 implementation note 96
// PlanetBintang Gallery 84 implementation note 97
// PlanetBintang Gallery 84 implementation note 98
// PlanetBintang Gallery 84 implementation note 99
// PlanetBintang Gallery 84 implementation note 100
// PlanetBintang Gallery 84 implementation note 101
// PlanetBintang Gallery 84 implementation note 102
// PlanetBintang Gallery 84 implementation note 103
// PlanetBintang Gallery 84 implementation note 104
// PlanetBintang Gallery 84 implementation note 105
// PlanetBintang Gallery 84 implementation note 106
// PlanetBintang Gallery 84 implementation note 107
// PlanetBintang Gallery 84 implementation note 108
// PlanetBintang Gallery 84 implementation note 109
// PlanetBintang Gallery 84 implementation note 110
// PlanetBintang Gallery 84 implementation note 111
// PlanetBintang Gallery 84 implementation note 112
