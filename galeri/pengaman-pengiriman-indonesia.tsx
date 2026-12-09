import { API_BASE } from "@/const";
import { REIC, reicComponent } from "@/reic/registry";
import { useAuth } from "@/_core/hooks/useAuth";
import { useEffect, useState } from "react";
import { Link } from "wouter";

type StoredFile = { id:string; original_name:string; mime_type:string; size_bytes:number; created_at:string };
type MediaItem = { id:string; title:string; description:string; type:string; status:string; mime_type:string; size_bytes:number; owner_email?:string };

async function api<T>(path:string, init:RequestInit = {}):Promise<T>{
  if(!API_BASE) throw new Error("URL API GALERI belum dikonfigurasi.");
  const response=await fetch(`${API_BASE}${path}`,{...init,credentials:"include",headers:{...(init.body instanceof FormData?{}:{"content-type":"application/json"}),...(init.headers||{})}});
  const body=await response.json().catch(()=>({}));
  if(!response.ok) throw new Error(body.error||`Permintaan gagal (${response.status})`);
  return body as T;
}
function bytes(n:number){if(!n)return "0 B";const u=["B","KB","MB","GB","TB"],i=Math.min(Math.floor(Math.log(n)/Math.log(1024)),4);return `${(n/1024**i).toFixed(i?1:0)} ${u[i]}`}

export default function GalleryDashboard(){
  const {user,loading,error,refresh,logout}=useAuth();
  const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [displayName,setDisplayName]=useState("");
  const [register,setRegister]=useState(false); const [files,setFiles]=useState<StoredFile[]>([]);
  const [media,setMedia]=useState<MediaItem[]>([]); const [title,setTitle]=useState(""); const [description,setDescription]=useState("");
  const [notice,setNotice]=useState(""); const [busy,setBusy]=useState(false);
  const canManage=user?.role==="admin"||user?.role==="editor";
  async function load(){
    if(!user)return;
    try{const result=await api<{files:StoredFile[]}>("/api/v1/files");setFiles(result.files||[])}catch(e){setNotice(e instanceof Error?e.message:"Gagal memuat file")}
    if(canManage){try{const result=await api<{items:MediaItem[]}>("/api/v1/admin/media");setMedia(result.items||[])}catch(e){setNotice(e instanceof Error?e.message:"Gagal memuat media")}}
  }
  useEffect(()=>{void load()},[user?.id,user?.role]);
  async function authenticate(){
    setBusy(true);setNotice("");
    try{
      if(register){await api("/api/v1/register",{method:"POST",body:JSON.stringify({email,password,displayName})});setRegister(false);setNotice("Akun berhasil dibuat. Silakan masuk.");}
      else{await api("/api/v1/login",{method:"POST",body:JSON.stringify({email,password})});await refresh();}
    }catch(e){setNotice(e instanceof Error?e.message:"Autentikasi gagal")}finally{setBusy(false)}
  }
  async function uploadFile(file:File){
    setBusy(true);setNotice("");
    try{
      const created=await api<{file:{id:string}}>("/api/v1/files",{method:"POST",body:JSON.stringify({name:file.name,mimeType:file.type||"application/octet-stream",sizeBytes:file.size})});
      await api(`/api/v1/files/${created.file.id}/content`,{method:"PUT",headers:{"content-type":file.type||"application/octet-stream"},body:file});
      setNotice(`Berhasil menyimpan ${file.name} pada RILEMANAJER.`);await load();
    }catch(e){setNotice(e instanceof Error?e.message:"Upload gagal")}finally{setBusy(false)}
  }
  async function createMedia(file:File){
    const created=await api<{item:{id:string}}>("/api/v1/admin/media",{method:"POST",body:JSON.stringify({title:title.trim()||file.name,description:description.trim()||"Konten GALERI",type:file.type.startsWith("video/")?"video":"image",placement:"gallery",status:"draft",fileName:file.name,sizeBytes:file.size,mimeType:file.type})});
    await api(`/api/v1/admin/media/${created.item.id}/content`,{method:"PUT",headers:{"content-type":file.type},body:file});
    setTitle("");setDescription("");setNotice("Media tersimpan sebagai Draft. Kirim ke Review sebelum Admin menerbitkan.");await load();
  }
  async function action(id:string,kind:"review"|"publish"|"archive"){
    try{await api(`/api/v1/admin/media/${id}/${kind}`,{method:"POST"});setNotice(`Status media diperbarui: ${kind}`);await load()}catch(e){setNotice(e instanceof Error?e.message:"Aksi gagal")}
  }
  if(loading)return <main className="pb-auth-loading" {...reicComponent(REIC.loading)}>Memuat sesi GALERI…</main>;
  if(!user)return <main className="pb-auth-gate" {...reicComponent(register?REIC.register:REIC.login)} style={{maxWidth:520,margin:"8vh auto",padding:28}}>
    <div className="pb-auth-brand"><img src="/.L/galeri/PLANETBINTANGREIC.png" alt="Logo GALERI PlanetBintang"/><strong>GALERI</strong><span>MEDIA CENTER · PLANETBINTANG</span></div><p className="pb-eyebrow">PLANETBINTANG / GALERI</p><h1>{register?"Buat akun GALERI":"Masuk ke GALERI"}</h1>
    <p className="pb-muted">Akun dan sesi dikelola langsung oleh REIC Server. Kata sandi minimal 12 karakter.</p>
    <div className="pb-auth-switch" role="group" aria-label="Pilih formulir autentikasi"><button type="button" className={register?"pb-button pb-button-secondary":"pb-button pb-button-primary"} aria-pressed={!register} onClick={()=>setRegister(false)}>Login</button><button type="button" className={register?"pb-button pb-button-primary":"pb-button pb-button-secondary"} aria-pressed={register} onClick={()=>setRegister(true)}>Registrasi</button></div>
    {register&&<label className="pb-form-field">Nama tampilan<input value={displayName} onChange={e=>setDisplayName(e.target.value)} placeholder="Nama pengguna"/></label>}
    <label className="pb-form-field">Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="nama@email.com"/></label>
    <label className="pb-form-field">Kata sandi<input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Minimal 12 karakter"/></label>
    <button className="pb-button pb-button-primary pb-button-large" disabled={busy||!email||password.length<12||(register&&!displayName.trim())} onClick={()=>void authenticate()}>{busy?"Memproses…":register?"Daftar akun":"Masuk"}</button>

    {notice&&<p role="status">{notice}</p>}{error&&<p role="alert">{error}</p>}
    <p><Link href="/home" className="pb-text-link">Kembali ke halaman GALERI</Link></p>
  </main>;
  return <main className="pb-dashboard-shell" {...reicComponent(REIC.shell)} style={{display:"block",minHeight:"100vh",padding:24}}>
    <header {...reicComponent(REIC.profile)} className="pb-dashboard-topbar" style={{position:"sticky",top:0,zIndex:2}}><div><p className="pb-eyebrow">PLANETBINTANG / GALERI</p><h1>Ruang Kerja</h1></div><div className="pb-top-profile"><strong>{user.name}</strong><span>{user.email} · {user.role}</span><button className="pb-button pb-button-secondary" onClick={()=>void logout()}>Keluar</button></div></header>
    <section className="pb-dashboard-content" style={{maxWidth:1200,margin:"24px auto"}}>
      {notice&&<p {...reicComponent(REIC.notification)} className="pb-card" role="status">{notice}</p>}
      <div {...reicComponent(REIC.overview)} className="pb-overview-grid">
        <article className="pb-card"><span className="pb-card-kicker">AKUN</span><h2>{user.name}</h2><p>{user.email}</p><p>Peran: <strong>{user.role.toUpperCase()}</strong></p></article>
        <article className="pb-card"><span className="pb-card-kicker">RILEMANAJER STORAGE</span><h2>{bytes(Number(user.used_bytes)||0)} / {bytes(Number(user.quota_bytes)||0)}</h2><p>File disimpan pada namespace privat akun.</p></article>
        <article className="pb-card"><span className="pb-card-kicker">FILE PRIBADI</span><h2>{files.length} berkas</h2><label className="pb-button pb-button-primary">Unggah file<input type="file" hidden onChange={e=>{const f=e.target.files?.[0];if(f)void uploadFile(f);e.currentTarget.value=""}}/></label></article>
      </div>
      <section {...reicComponent(REIC.privateFiles)} className="pb-card" style={{marginTop:20}}><div className="pb-section-heading"><div><span className="pb-card-kicker">PRIVATE STORAGE</span><h2>File Saya</h2></div></div>
        {files.length?files.map(f=><div className="pb-item-row" key={f.id}><div><strong>{f.original_name}</strong><small>{f.mime_type} · {bytes(Number(f.size_bytes))}</small></div><span>{new Date(f.created_at).toLocaleDateString("id-ID")}</span><a href={`${API_BASE}/api/v1/files/${f.id}/content`} target="_blank" rel="noreferrer">Unduh</a></div>):<p className="pb-empty">Belum ada file tersimpan.</p>}
      </section>
      {canManage&&<section {...reicComponent(REIC.mediaLibrary)} className="pb-card" style={{marginTop:20}}><span className="pb-card-kicker">EDITORIAL WORKFLOW</span><h2>Kelola Media GALERI</h2><p className="pb-muted">Editor mengirim Draft ke Review. Hanya Admin yang dapat menerbitkan.</p>
        <label className="pb-form-field">Judul media<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Judul konten"/></label>
        <label className="pb-form-field">Deskripsi<textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Deskripsi media"/></label>
        <label {...reicComponent(REIC.mediaUploader)} className="pb-button pb-button-secondary">Tambah foto/video<input type="file" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime" hidden onChange={e=>{const f=e.target.files?.[0];if(f){setBusy(true);void createMedia(f).catch(err=>setNotice(err instanceof Error?err.message:"Gagal membuat media")).finally(()=>setBusy(false))}e.currentTarget.value=""}}/></label>
        <div style={{marginTop:18}}>{media.map(item=><div className="pb-item-row" key={item.id}><div><strong>{item.title}</strong><small>{item.owner_email||"GALERI"} · {bytes(Number(item.size_bytes))}</small></div><span {...reicComponent(REIC.workflowStatus)} className="pb-badge">{item.status}</span>{item.status==="draft"&&<button className="pb-button pb-button-secondary" {...reicComponent(REIC.submitReview)} onClick={()=>void action(item.id,"review")}>Kirim Review</button>}{item.status==="review"&&user.role==="admin"&&<button className="pb-button pb-button-primary" {...reicComponent(REIC.publish)} onClick={()=>void action(item.id,"publish")}>Terbitkan</button>}{item.status!=="archived"&&user.role==="admin"&&<button className="pb-button pb-button-secondary" onClick={()=>void action(item.id,"archive")}>Arsipkan</button>}</div>)}</div>
      </section>}
    </section>
  </main>;
}
