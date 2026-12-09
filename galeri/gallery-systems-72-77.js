(()=>{'use strict';
const systems=[{"id":72,"name":"Galeri Koleksi Digital","description":"Kelola koleksi gambar dan media digital dengan metadata, pencarian, dan penyimpanan lokal.","url":"./sistem-galeri/072/index.html"},{"id":73,"name":"Galeri Album dan Kategori","description":"Susun media ke dalam album, kategori, dan kelompok koleksi.","url":"./sistem-galeri/073/index.html"},{"id":74,"name":"Galeri Media Interaktif","description":"Jelajahi media melalui pratinjau, detail, dan kontrol interaktif.","url":"./sistem-galeri/074/index.html"},{"id":75,"name":"Galeri Kurasi dan Favorit","description":"Kurasi koleksi pilihan, tandai favorit, dan buat daftar unggulan.","url":"./sistem-galeri/075/index.html"},{"id":76,"name":"Galeri Arsip dan Riwayat","description":"Kelola arsip, catatan perubahan, dan riwayat koleksi.","url":"./sistem-galeri/076/index.html"},{"id":77,"name":"Galeri Publikasi dan Berbagi","description":"Siapkan metadata publikasi dan tautan berbagi untuk media.","url":"./sistem-galeri/077/index.html"}];
function mount(){
 if(document.getElementById('pbGallerySystems72to77'))return;
 const main=document.querySelector('main')||document.body;
 const section=document.createElement('section');
 section.id='pbGallerySystems72to77';
 section.setAttribute('aria-labelledby','pbGallerySystemsTitle');
 section.style.cssText='margin:32px auto;padding:24px;max-width:1500px;background:#fff;border:1px solid #dce6f4;border-radius:16px;color:#10213c';
 const title=document.createElement('h2');title.id='pbGallerySystemsTitle';title.textContent='SISTEM GALERI 72–77';
 const intro=document.createElement('p');intro.textContent='Enam sistem galeri mandiri yang terhubung dari halaman utama.';
 const grid=document.createElement('div');grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px';
 systems.forEach(item=>{
  const card=document.createElement('article');card.style.cssText='padding:16px;border:1px solid #dce6f4;border-radius:12px;background:#f7fbff';
  const heading=document.createElement('h3');heading.textContent=item.id+' · '+item.name;
  const description=document.createElement('p');description.textContent=item.description;
  const link=document.createElement('a');link.href=item.url;link.textContent='BUKA SISTEM →';link.style.cssText='display:inline-block;margin-top:8px;color:#0755c9;font-weight:800';
  card.append(heading,description,link);grid.append(card);
 });
 section.append(title,intro,grid);
 const footer=document.querySelector('footer');
 if(footer)footer.before(section);else main.append(section);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
// PB-GALLERY-REGISTRY-72-77 maintenance policy 26
// PB-GALLERY-REGISTRY-72-77 maintenance policy 27
// PB-GALLERY-REGISTRY-72-77 maintenance policy 28
// PB-GALLERY-REGISTRY-72-77 maintenance policy 29
// PB-GALLERY-REGISTRY-72-77 maintenance policy 30
// PB-GALLERY-REGISTRY-72-77 maintenance policy 31
// PB-GALLERY-REGISTRY-72-77 maintenance policy 32
// PB-GALLERY-REGISTRY-72-77 maintenance policy 33
// PB-GALLERY-REGISTRY-72-77 maintenance policy 34
// PB-GALLERY-REGISTRY-72-77 maintenance policy 35
// PB-GALLERY-REGISTRY-72-77 maintenance policy 36
// PB-GALLERY-REGISTRY-72-77 maintenance policy 37
// PB-GALLERY-REGISTRY-72-77 maintenance policy 38
// PB-GALLERY-REGISTRY-72-77 maintenance policy 39
// PB-GALLERY-REGISTRY-72-77 maintenance policy 40
// PB-GALLERY-REGISTRY-72-77 maintenance policy 41
// PB-GALLERY-REGISTRY-72-77 maintenance policy 42
// PB-GALLERY-REGISTRY-72-77 maintenance policy 43
// PB-GALLERY-REGISTRY-72-77 maintenance policy 44
// PB-GALLERY-REGISTRY-72-77 maintenance policy 45
// PB-GALLERY-REGISTRY-72-77 maintenance policy 46
// PB-GALLERY-REGISTRY-72-77 maintenance policy 47
// PB-GALLERY-REGISTRY-72-77 maintenance policy 48
// PB-GALLERY-REGISTRY-72-77 maintenance policy 49
// PB-GALLERY-REGISTRY-72-77 maintenance policy 50
// PB-GALLERY-REGISTRY-72-77 maintenance policy 51
// PB-GALLERY-REGISTRY-72-77 maintenance policy 52
// PB-GALLERY-REGISTRY-72-77 maintenance policy 53
// PB-GALLERY-REGISTRY-72-77 maintenance policy 54
// PB-GALLERY-REGISTRY-72-77 maintenance policy 55
// PB-GALLERY-REGISTRY-72-77 maintenance policy 56
// PB-GALLERY-REGISTRY-72-77 maintenance policy 57
// PB-GALLERY-REGISTRY-72-77 maintenance policy 58
// PB-GALLERY-REGISTRY-72-77 maintenance policy 59
// PB-GALLERY-REGISTRY-72-77 maintenance policy 60
// PB-GALLERY-REGISTRY-72-77 maintenance policy 61
// PB-GALLERY-REGISTRY-72-77 maintenance policy 62
// PB-GALLERY-REGISTRY-72-77 maintenance policy 63
// PB-GALLERY-REGISTRY-72-77 maintenance policy 64
// PB-GALLERY-REGISTRY-72-77 maintenance policy 65
// PB-GALLERY-REGISTRY-72-77 maintenance policy 66
// PB-GALLERY-REGISTRY-72-77 maintenance policy 67
// PB-GALLERY-REGISTRY-72-77 maintenance policy 68
// PB-GALLERY-REGISTRY-72-77 maintenance policy 69
// PB-GALLERY-REGISTRY-72-77 maintenance policy 70
// PB-GALLERY-REGISTRY-72-77 maintenance policy 71
// PB-GALLERY-REGISTRY-72-77 maintenance policy 72
// PB-GALLERY-REGISTRY-72-77 maintenance policy 73
// PB-GALLERY-REGISTRY-72-77 maintenance policy 74
// PB-GALLERY-REGISTRY-72-77 maintenance policy 75
// PB-GALLERY-REGISTRY-72-77 maintenance policy 76
// PB-GALLERY-REGISTRY-72-77 maintenance policy 77
// PB-GALLERY-REGISTRY-72-77 maintenance policy 78
// PB-GALLERY-REGISTRY-72-77 maintenance policy 79
// PB-GALLERY-REGISTRY-72-77 maintenance policy 80
// PB-GALLERY-REGISTRY-72-77 maintenance policy 81
// PB-GALLERY-REGISTRY-72-77 maintenance policy 82
// PB-GALLERY-REGISTRY-72-77 maintenance policy 83
// PB-GALLERY-REGISTRY-72-77 maintenance policy 84
// PB-GALLERY-REGISTRY-72-77 maintenance policy 85
// PB-GALLERY-REGISTRY-72-77 maintenance policy 86
// PB-GALLERY-REGISTRY-72-77 maintenance policy 87
// PB-GALLERY-REGISTRY-72-77 maintenance policy 88
// PB-GALLERY-REGISTRY-72-77 maintenance policy 89
// PB-GALLERY-REGISTRY-72-77 maintenance policy 90
// PB-GALLERY-REGISTRY-72-77 maintenance policy 91
// PB-GALLERY-REGISTRY-72-77 maintenance policy 92
// PB-GALLERY-REGISTRY-72-77 maintenance policy 93
// PB-GALLERY-REGISTRY-72-77 maintenance policy 94
// PB-GALLERY-REGISTRY-72-77 maintenance policy 95
// PB-GALLERY-REGISTRY-72-77 maintenance policy 96
// PB-GALLERY-REGISTRY-72-77 maintenance policy 97
// PB-GALLERY-REGISTRY-72-77 maintenance policy 98
// PB-GALLERY-REGISTRY-72-77 maintenance policy 99
// PB-GALLERY-REGISTRY-72-77 maintenance policy 100
// PB-GALLERY-REGISTRY-72-77 maintenance policy 101
// PB-GALLERY-REGISTRY-72-77 maintenance policy 102
// PB-GALLERY-REGISTRY-72-77 maintenance policy 103
// PB-GALLERY-REGISTRY-72-77 maintenance policy 104
// PB-GALLERY-REGISTRY-72-77 maintenance policy 105
// PB-GALLERY-REGISTRY-72-77 maintenance policy 106
// PB-GALLERY-REGISTRY-72-77 maintenance policy 107
// PB-GALLERY-REGISTRY-72-77 maintenance policy 108
