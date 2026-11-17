import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";

type User = { id: number; email: string; name: string; role: string; status?: string; plan?: string; quotaRequests?: number; usedRequests?: number; quotaResetAt?: string; createdAt?: string; lastLoginAt?: string | null };
type UsageData = { quota: { plan: string; limit: number; used: number; remaining: number; resetAt: string }; usage: Array<{ id: number; userId?: number; action: string; units: number; model?: string | null; createdAt?: string }>; members?: Array<{id:number;email:string;name:string;plan:string;quotaRequests:number;usedRequests:number;status:string}> };
type AccountFile = { id: number; path: string; name: string; mime: string; content: string; size: number; updatedAt?: string };
type AuditEvent = { id: number; userId: number | null; action: string; detail?: unknown; createdAt?: string };
const TOKEN_KEY = "aireber.account.token.v1";
const api = async (method: "GET" | "POST", action: string, body?: Record<string, unknown>, token?: string) => {
  const [actionName, ...queryParts] = action.split("&");
  const query = "?action=" + encodeURIComponent(actionName) + (queryParts.length ? "&" + queryParts.join("&") : "");
  const response = await fetch("/api/account" + (method === "GET" ? query : ""), {
    method, headers: { "content-type": "application/json", ...(token ? { authorization: "Bearer " + token } : {}) },
    ...(method === "POST" ? { body: JSON.stringify({ action, ...body }) } : {}),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Permintaan akun gagal.");
  return data;
};

export const Route = createFileRoute("/account")({ component: AccountPage });

function AccountPage() {
  const [token, setToken] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [section, setSection] = useState<"dashboard" | "profile" | "settings" | "files" | "quota" | "monitoring" | "members" | "notifications" | "search">("dashboard");
  const [usage, setUsage] = useState<UsageData | null>(null);
  const [members, setMembers] = useState<User[]>([]);
  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>([]);
  const [auditCursor, setAuditCursor] = useState<number | null>(null);
  const [auditBusy, setAuditBusy] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [files, setFiles] = useState<AccountFile[]>([]);
  const [settings, setSettings] = useState({ theme: "rile-global", saveChatHistory: true, emailNotice: false });
  const [fileName, setFileName] = useState("");
  const [filePath, setFilePath] = useState("aireber/workspace/catatan.txt");
  const [fileContent, setFileContent] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [refreshedAt, setRefreshedAt] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchScope, setSearchScope] = useState<"all" | "files" | "activity" | "members">("all");
  const [searchPage, setSearchPage] = useState(0);

  const searchResults = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase("id-ID");
    if (!query || !user) return [];
    const results: Array<{ id: string; category: "File" | "Aktivitas" | "Pemakaian" | "Anggota"; title: string; detail: string; section: "files" | "monitoring" | "members"; file?: AccountFile }> = [];
    if (searchScope === "all" || searchScope === "files") for (const file of files) {
      const haystack = (file.name + " " + file.path + " " + file.content).toLocaleLowerCase("id-ID");
      if (haystack.includes(query)) {
        const contentIndex = file.content.toLocaleLowerCase("id-ID").indexOf(query);
        const excerpt = contentIndex >= 0 ? file.content.slice(Math.max(0, contentIndex - 55), contentIndex + 100).replace(/\s+/g, " ") : file.path;
        results.push({ id: "file-" + file.id, category: "File", title: file.name, detail: excerpt || file.path, section: "files", file });
      }
    }
    if (searchScope === "all" || searchScope === "activity") {
      for (const event of auditEvents) {
        const title = event.action.replaceAll("_", " ");
        if ((title + " " + String(event.detail ?? "")).toLocaleLowerCase("id-ID").includes(query)) results.push({ id: "audit-" + event.id, category: "Aktivitas", title, detail: event.createdAt ? new Date(event.createdAt).toLocaleString("id-ID") : "Riwayat audit akun", section: "monitoring" });
      }
      for (const item of usage?.usage || []) {
        const title = item.action + " · " + (item.model || "AI Provider");
        if (title.toLocaleLowerCase("id-ID").includes(query)) results.push({ id: "usage-" + item.id, category: "Pemakaian", title, detail: item.createdAt ? new Date(item.createdAt).toLocaleString("id-ID") : item.units + " unit", section: "monitoring" });
      }
    }
    if ((searchScope === "all" || searchScope === "members") && user.role === "admin") for (const member of members) {
      if ((member.name + " " + member.email + " " + member.role + " " + (member.plan || "")).toLocaleLowerCase("id-ID").includes(query)) results.push({ id: "member-" + member.id, category: "Anggota", title: member.name, detail: member.email + " · " + (member.plan || "free").toUpperCase(), section: "members" });
    }
    return results;
  }, [searchQuery, searchScope, user, files, auditEvents, usage, members]);
  const pageSize = 20;
  const visibleSearchResults = searchResults.slice(searchPage * pageSize, (searchPage + 1) * pageSize);

  const refresh = async (activeToken: string) => {
    const [me, storedFiles, storedSettings, storedUsage, storedAudit] = await Promise.all([
      api("GET", "me", undefined, activeToken), api("GET", "files", undefined, activeToken), api("GET", "settings", undefined, activeToken), api("GET", "usage", undefined, activeToken), api("GET", "audit", undefined, activeToken),
    ]);
    setUser(me.user); setName(me.user.name); setFiles(storedFiles.files || []); setUsage(storedUsage); setAuditEvents(storedAudit.audit || []); setAuditCursor(storedAudit.nextCursor ?? null); setRefreshedAt(new Date().toISOString());
    if (me.user.role === "admin") { const adminData = await api("GET", "members", undefined, activeToken); setMembers(adminData.members || []); }
  };
  useEffect(() => {
    const saved = window.localStorage.getItem(TOKEN_KEY);
    if (saved) { setToken(saved); refresh(saved).catch(() => { window.localStorage.removeItem(TOKEN_KEY); setToken(""); }); }
  }, []);

  const submitAuth = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setStatus("");
    try {
      const result = await api("POST", mode === "register" ? "register" : "login", { name, email, password });
      window.localStorage.setItem(TOKEN_KEY, result.token); setToken(result.token); setPassword("");
      await refresh(result.token); setStatus(mode === "register" ? "Akun berhasil dibuat." : "Login berhasil."); setSection("dashboard");
    } catch (error) { setStatus(error instanceof Error ? error.message : "Autentikasi gagal."); }
    finally { setBusy(false); }
  };
  const loadMoreAudit = async () => {
    if (!token || auditCursor === null || auditBusy) return;
    setAuditBusy(true);
    try {
      const result = await api("GET", "audit&before=" + auditCursor + "&limit=50", undefined, token);
      setAuditEvents((current) => [...current, ...(result.audit || [])]);
      setAuditCursor(result.nextCursor ?? null);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Riwayat audit gagal dimuat.");
    } finally {
      setAuditBusy(false);
    }
  };
  const refreshDashboard = async () => {
    if (!token) return;
    setBusy(true); setStatus("");
    try { await refresh(token); setStatus("Data dashboard berhasil diperbarui."); }
    catch (error) { setStatus(error instanceof Error ? error.message : "Dashboard gagal diperbarui."); }
    finally { setBusy(false); }
  };
  const logout = async () => {
    try { await api("POST", "logout", {}, token); } catch { /* token lokal tetap dibersihkan */ }
    window.localStorage.removeItem(TOKEN_KEY); setToken(""); setUser(null); setFiles([]); setStatus("Anda telah keluar.");
  };
  const saveProfile = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true);
    try { const result = await api("POST", "update-profile", { name }, token); setUser(result.user); setStatus("Profil berhasil diperbarui."); }
    catch (error) { setStatus(error instanceof Error ? error.message : "Profil gagal disimpan."); }
    finally { setBusy(false); }
  };
  const saveSettings = async () => {
    setBusy(true);
    try { await api("POST", "update-settings", { settings }, token); setStatus("Pengaturan tersimpan pada database AIREBER."); }
    catch (error) { setStatus(error instanceof Error ? error.message : "Pengaturan gagal disimpan."); }
    finally { setBusy(false); }
  };
  const saveFile = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true);
    try {
      const result = await api("POST", "save-file", { path: filePath, name: fileName || filePath.split("/").pop(), content: fileContent, mime: "text/plain;charset=utf-8", metadata: { module: "aireber", manager: "file-manager" } }, token);
      setFiles((old) => [result.file, ...old.filter((file) => file.path !== result.file.path)]); setStatus("File disimpan ke File Manager AIREBER.");
    } catch (error) { setStatus(error instanceof Error ? error.message : "File gagal disimpan."); }
    finally { setBusy(false); }
  };
  const deleteFile = async (file: AccountFile) => {
    if (!window.confirm("Hapus " + file.path + " dari File Manager?")) return;
    try { await api("POST", "delete-file", { id: file.id }, token); setFiles((old) => old.filter((item) => item.id !== file.id)); setStatus("File dihapus."); }
    catch (error) { setStatus(error instanceof Error ? error.message : "File gagal dihapus."); }
  };

  return (
    <main className="aireber-account">
      <div className="aireber-account-head">
        <div><p className="account-eyebrow">AIREBER / ACCOUNT CENTER</p><h1>Akun &amp; Manajemen AIREBER</h1><p>Kelola identitas, preferensi AI, proyek, dan file workspace dalam satu pusat data.</p></div>
        <Link to="/" className="account-back">← Kembali ke AI Studio</Link>
      </div>
      {!user ? (
        <section className="account-auth-card">
          <div className="account-auth-intro"><span className="account-mark">Re</span><h2>{mode === "register" ? "Buat akun AIREBER" : "Login AIREBER"}</h2><p>Akun disimpan pada registri server AIREBER. Password diproses dengan PBKDF2 dan tidak disimpan sebagai teks biasa.</p></div>
          <div className="account-mode"><button className={mode === "login" ? "selected" : ""} onClick={() => setMode("login")}>LOGIN</button><button className={mode === "register" ? "selected" : ""} onClick={() => setMode("register")}>REGISTER</button></div>
          <form className="account-form" onSubmit={submitAuth}>
            {mode === "register" && <label>Nama pengguna<input required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>}
            <label>Email<input required type="email" maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
            <label>Kata sandi<input required type="password" minLength={10} maxLength={128} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} /></label>
            <button className="account-primary" disabled={busy}>{busy ? "Memproses…" : mode === "register" ? "Buat Akun" : "Login"}</button>
          </form>
          <p className="account-status" role="status">{status || "Backend memerlukan deployment Netlify dan database yang sudah aktif."}</p>
          <p className="account-footnote">GitHub Pages adalah hosting statis. Jika API tidak tersedia pada origin ini, buka deployment Netlify AIREBER yang telah dikonfigurasi.</p>
        </section>
      ) : (
        <div className="account-layout">
          <aside className={"account-sidebar" + (sidebarCollapsed ? " is-collapsed" : "")}>
            <button type="button" className="account-sidebar-toggle" aria-expanded={!sidebarCollapsed} aria-controls="account-sidebar-navigation" onClick={() => setSidebarCollapsed((value) => !value)}>{sidebarCollapsed ? "Tampilkan navigasi" : "Ciutkan navigasi"}</button>
            <div id="account-sidebar-navigation" className="account-sidebar-navigation">
            <div className="account-user"><span className="account-avatar">{user.name.slice(0,1).toUpperCase()}</span><b>{user.name}</b><small>{user.email}</small><span className="account-role">{user.role.toUpperCase()}</span></div>
            <div className="account-nav-group"><small>AKUN & PREFERENSI</small>{(["dashboard","profile","settings","quota"] as const).map((item) => <button key={item} className={section === item ? "active" : ""} onClick={() => setSection(item)}>{({dashboard:"Dashboard",profile:"Profil",settings:"Pengaturan",quota:"Paket & Kuota"})[item]}</button>)}</div>
            <div className="account-nav-group"><small>PENCARIAN</small><button className={section === "search" ? "active" : ""} onClick={() => setSection("search")}>Pencarian Terpadu</button></div>
             <div className="account-nav-group"><small>WORKSPACE & OPERASI</small>{(["files","monitoring","notifications",...(user.role === "admin" ? ["members" as const] : [])] as const).map((item) => <button key={item} className={section === item ? "active" : ""} onClick={() => setSection(item)}>{({files:"File Manager",monitoring:"Monitoring",notifications:"Notifikasi & Pesan",members:"Anggota"})[item]}</button>)}</div>
            <button className="account-logout" onClick={logout}>Keluar dari akun</button>
            </div>
          </aside>
          <section className="account-content">
            {section === "dashboard" && <><p className="account-eyebrow">OVERVIEW / AIREBER</p><h2>Dashboard Profil</h2><div className="account-stats"><article><small>STATUS AKUN</small><b>AKTIF</b></article><article><small>PAKET</small><b>{(user.plan || "free").toUpperCase()}</b></article><article><small>SISA KUOTA</small><b>{usage?.quota.remaining ?? "—"}</b></article></div>
            {user.role === "admin" && <><div className="account-admin-toolbar"><div><b>OPERASI ADMIN</b><small>{refreshedAt ? "Snapshot diperbarui " + new Date(refreshedAt).toLocaleString("id-ID") : "Snapshot belum tersedia"}</small></div><button type="button" className="account-primary compact" onClick={() => void refreshDashboard()} disabled={busy}>{busy ? "Memuat…" : "Perbarui data"}</button></div><div className="account-stats"><article><small>ANGGOTA TERDAFTAR</small><b>{members.length}</b></article><article><small>ANGGOTA AKTIF</small><b>{members.filter((member) => (member.status || "active") === "active").length}</b></article><article><small>DITANGGUHKAN</small><b>{members.filter((member) => member.status === "suspended").length}</b></article><article><small>PAKET NON-FREE</small><b>{members.filter((member) => member.plan && member.plan !== "free").length}</b></article><article><small>EVENT PEMAKAIAN TERMUAT</small><b>{usage?.usage.length ?? 0}</b></article><article><small>STATUS DATA</small><b>{usage && members.length >= 0 ? "TERHUBUNG" : "BELUM ADA"}</b></article></div><p className="account-footnote">Metrik berasal dari snapshot API AIREBER yang dimuat saat sesi ini diperbarui. Event pemakaian dibatasi oleh API; paket non-free bukan bukti pembayaran dan bukan pendapatan.</p><div className="account-admin-shortcuts"><button type="button" onClick={() => setSection("members")}>Kelola anggota</button><button type="button" onClick={() => setSection("monitoring")}>Lihat monitoring</button><button type="button" onClick={() => setSection("files")}>Buka File Manager</button></div></>}
            <div className="account-panel"><h3>Penggunaan AI bulan ini</h3><div className="quota-track"><span style={{width: Math.min(100, ((usage?.quota.used || 0) / Math.max(1, usage?.quota.limit || 1)) * 100) + "%"}} /></div><p>{usage?.quota.used ?? 0} dari {usage?.quota.limit ?? 0} request terpakai. Reset: {usage?.quota.resetAt ? new Date(usage.quota.resetAt).toLocaleDateString("id-ID") : "—"}.</p><button className="account-primary compact" onClick={() => setSection("quota")}>Kelola Paket dan Kuota</button></div><div className="account-panel"><h3>Ringkasan akun</h3><p>Nama: {user.name}</p><p>Email: {user.email}</p><p>Terdaftar: {user.createdAt ? new Date(user.createdAt).toLocaleString("id-ID") : "—"}</p><p>Login terakhir: {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString("id-ID") : "Sesi saat ini"}</p></div><div className="account-panel"><h3>Manajemen AIREBER</h3><p>Kelola file, prompt, konfigurasi, dan dokumen AIREBER melalui File Manager akun. Data setiap akun dipisahkan di database server.</p><button className="account-primary compact" onClick={() => setSection("files")}>Buka File Manager</button></div></>}
            {section === "profile" && <><p className="account-eyebrow">IDENTITAS PENGGUNA</p><h2>Profil Akun</h2><form className="account-form account-panel" onSubmit={saveProfile}><label>Nama tampilan<input value={name} maxLength={80} onChange={(e) => setName(e.target.value)} required /></label><label>Email terdaftar<input value={user.email} readOnly /></label><label>ID akun<input value={"AIREBER-" + user.id} readOnly /></label><button className="account-primary" disabled={busy}>Simpan Profil</button></form></>}
            {section === "settings" && <><p className="account-eyebrow">PREFERENSI &amp; KEAMANAN</p><h2>Pengaturan Akun</h2><div className="account-panel account-form"><label>Tema Global AIREBER<select value="rile-global" disabled><option value="rile-global">RILE Global · Blue / Cyan Glass</option></select></label><label className="account-check"><input type="checkbox" checked={settings.saveChatHistory} onChange={(e) => setSettings((old) => ({...old, saveChatHistory:e.target.checked}))} /> Simpan preferensi riwayat chat</label><label className="account-check"><input type="checkbox" checked={settings.emailNotice} onChange={(e) => setSettings((old) => ({...old, emailNotice:e.target.checked}))} /> Notifikasi email (preferensi)</label><button className="account-primary" onClick={saveSettings} disabled={busy}>Simpan Pengaturan</button></div></>}
            {section === "files" && <><p className="account-eyebrow">REIC FILE REGISTRY</p><h2>File Manager Akun</h2><p className="account-muted">Penyimpanan server terpisah per akun. Path file berada pada namespace akun AIREBER.</p><form className="account-panel account-form" onSubmit={saveFile}><label>Nama file<input value={fileName} onChange={(e) => setFileName(e.target.value)} placeholder="catatan.txt" /></label><label>Path<input value={filePath} onChange={(e) => setFilePath(e.target.value)} required /></label><label>Isi file<textarea rows={5} value={fileContent} onChange={(e) => setFileContent(e.target.value)} /></label><button className="account-primary" disabled={busy}>Simpan ke File Manager</button></form><div className="account-file-list">{files.map((file) => <article key={file.id}><div><b>{file.name}</b><small>{file.path} · {file.size.toLocaleString("id-ID")} byte</small></div><button onClick={() => {setFileName(file.name);setFilePath(file.path);setFileContent(file.content);}}>Buka</button><button className="danger" onClick={() => void deleteFile(file)}>Hapus</button></article>)}{files.length === 0 && <div className="account-panel">Belum ada file akun. Buat file pertama melalui formulir di atas.</div>}</div></>}
            {section === "quota" && <><p className="account-eyebrow">MEMBERSHIP / USAGE LIMITS</p><h2>Paket &amp; Kuota AI</h2><div className="account-stats"><article><small>PAKET AKTIF</small><b>{(usage?.quota.plan || "free").toUpperCase()}</b></article><article><small>KUOTA BULANAN</small><b>{usage?.quota.limit ?? 30}</b></article><article><small>TERSISA</small><b>{usage?.quota.remaining ?? 30}</b></article></div><div className="plan-grid">{[{key:"free",name:"Free",price:"Rp0",quota:"30 request/bulan",features:"Uji coba AI Studio"},{key:"creator",name:"Creator",price:"Rp99.000",quota:"500 request/bulan",features:"Produksi web, app, dan chat"},{key:"pro",name:"Pro",price:"Rp299.000",quota:"3.000 request/bulan",features:"Produksi intensif dan workflow"},{key:"enterprise",name:"Enterprise",price:"Hubungi kami",quota:"30.000 request/bulan*",features:"Tim dan kapasitas lebih besar"}].map((plan) => <article className={"plan-card " + ((usage?.quota.plan || "free") === plan.key ? "current" : "")} key={plan.key}><small>{plan.name.toUpperCase()}</small><h3>{plan.price}<span>/bulan</span></h3><b>{plan.quota}</b><p>{plan.features}</p>{(usage?.quota.plan || "free") === plan.key ? <span className="plan-current">Paket aktif</span> : <span className="plan-contact">Hubungi pengelola AIREBER untuk aktivasi paket.</span>}</article>)}</div><p className="account-footnote">*Kuota paket ditetapkan pengelola. Harga merupakan rancangan paket dan belum menjadi transaksi otomatis. Gateway pembayaran perlu dikonfigurasi sebelum penagihan aktif.</p></>}
            {section === "monitoring" && <><p className="account-eyebrow">AI OPERATIONS / ACTIVITY</p><h2>Monitoring Pemakaian</h2><div className="account-stats"><article><small>REQUEST TERCATAT</small><b>{usage?.usage.length ?? 0}</b></article><article><small>PEMAKAIAN BULAN INI</small><b>{usage?.quota.used ?? 0}</b></article><article><small>STATUS KUOTA</small><b>{(usage?.quota.remaining ?? 0) > 0 ? "NORMAL" : "HABIS"}</b></article></div>{user.role === "admin" && <div className="account-panel"><h3>Kuota seluruh anggota</h3><div className="member-table">{usage?.members?.map((member) => <article key={member.id}><div><b>{member.name}</b><small>{member.email} · {(member.plan || "free").toUpperCase()} · {member.status}</small></div><strong>{member.usedRequests}/{member.quotaRequests} request</strong></article>)}</div></div>}<div className="account-panel"><h3>Audit trail akun</h3><p className="account-muted">Riwayat tindakan akun ini. Waktu ditampilkan menurut zona waktu perangkat; detail tidak memuat password atau token.</p><div className="usage-table">{auditEvents.map((event) => <div key={event.id}><b>{event.action.replaceAll("_"," ")}</b><span>Event #{event.id}</span><small>{event.createdAt ? new Date(event.createdAt).toLocaleString("id-ID") : "—"}</small></div>)}</div>{auditEvents.length === 0 && <p>Belum ada peristiwa audit untuk akun ini.</p>}{auditCursor !== null && <button type="button" className="account-primary compact" onClick={() => void loadMoreAudit()} disabled={auditBusy}>{auditBusy ? "Memuat…" : "Muat aktivitas sebelumnya"}</button>}</div><div className="account-panel"><h3>Riwayat aktivitas AI</h3><div className="usage-table">{usage?.usage.map((row) => <div key={row.id}><b>{row.action.toUpperCase()}</b><span>{user.role === "admin" ? "Anggota #" + row.userId + " · " : ""}{row.model || "AI Provider"}</span><small>{row.createdAt ? new Date(row.createdAt).toLocaleString("id-ID") : "—"}</small><strong>{row.units} unit</strong></div>)}</div>{!usage?.usage.length && <p>Belum ada pemakaian AI tercatat.</p>}</div></>}
            {section === "search" && <><p className="account-eyebrow">AIREBER / PRIVATE INDEX</p><h2>Pencarian Terpadu</h2><p className="account-muted">Cari pada file, riwayat aktivitas, pemakaian AI, dan—khusus admin—daftar anggota yang sudah dapat diakses akun ini. Pencarian berjalan pada snapshot sesi saat ini; tidak mengindeks repositori publik atau data akun lain.</p><div className="account-panel account-form"><label htmlFor="account-global-search">Kata kunci<input id="account-global-search" type="search" value={searchQuery} onChange={(event) => { setSearchQuery(event.target.value); setSearchPage(0); }} placeholder="Cari nama file, isi dokumen, aktivitas…" /></label><label htmlFor="account-search-scope">Kategori<select id="account-search-scope" value={searchScope} onChange={(event) => { setSearchScope(event.target.value as typeof searchScope); setSearchPage(0); }}><option value="all">Semua kategori</option><option value="files">File akun</option><option value="activity">Aktivitas &amp; pemakaian</option>{user.role === "admin" && <option value="members">Anggota (admin)</option>}</select></label></div><div className="account-panel"><h3>{searchQuery.trim() ? searchResults.length + " hasil ditemukan" : "Masukkan kata kunci"}</h3>{visibleSearchResults.map((result) => <article className="account-search-result" key={result.id}><div><small>{result.category}</small><b>{result.title}</b><p>{result.detail}</p></div><button type="button" onClick={() => { setSection(result.section); if (result.file) { setFileName(result.file.name); setFilePath(result.file.path); setFileContent(result.file.content); } }}>{result.file ? "Buka file" : "Buka bagian"}</button></article>)}{searchQuery.trim() && searchResults.length === 0 && <p role="status">Tidak ada hasil pada data yang tersedia untuk akun ini.</p>}{searchResults.length > pageSize && <div className="account-admin-toolbar"><button type="button" className="account-primary compact" onClick={() => setSearchPage((page) => Math.max(0, page - 1))} disabled={searchPage === 0}>Sebelumnya</button><span>Halaman {searchPage + 1} dari {Math.ceil(searchResults.length / pageSize)}</span><button type="button" className="account-primary compact" onClick={() => setSearchPage((page) => Math.min(Math.ceil(searchResults.length / pageSize) - 1, page + 1))} disabled={(searchPage + 1) * pageSize >= searchResults.length}>Berikutnya</button></div>}</div><p className="account-footnote">Cakupan pencarian dibatasi oleh data yang telah dimuat API (file hingga 500, audit dan pemakaian sesuai pagination/batas API). Untuk pencarian seluruh PlanetBintang, diperlukan indeks publik terpisah dengan allowlist sumber dan sinkronisasi backend.</p></>}
             {section === "notifications" && <><p className="account-eyebrow">ACCOUNT CENTER / NOTIFICATIONS</p><h2>Notifikasi &amp; Pusat Pesan</h2><div className="account-panel" aria-live="polite"><h3>Belum ada kanal notifikasi aktif</h3><p className="account-muted">Pusat pesan sudah tersedia sebagai titik navigasi, tetapi layanan pengiriman, inbox, status dibaca/belum dibaca, dan penyimpanan pesan belum dikonfigurasi pada backend AIREBER.</p><p>Preferensi notifikasi email dapat diatur pada menu Pengaturan. Mengaktifkan preferensi tersebut belum mengirim email sampai provider dan worker pengiriman dikonfigurasi.</p><p className="account-footnote">Tidak ada pesan contoh yang ditampilkan sebagai pesan nyata. Pembaruan status akun tetap dapat dilihat pada Monitoring melalui riwayat audit.</p></div></>}
            {section === "members" && user.role === "admin" && <><p className="account-eyebrow">ADMINISTRATION / MEMBERS</p><h2>Manajemen Anggota</h2><p className="account-muted">Kelola status, paket, dan reset kuota anggota.</p><div className="member-table">{members.map((member) => <article key={member.id}><div><b>{member.name}</b><small>{member.email} · {member.role} · {(member.plan || "free").toUpperCase()}</small></div><select aria-label={"Paket " + member.email} defaultValue={member.plan || "free"} id={"plan-" + member.id}><option value="free">Free</option><option value="creator">Creator</option><option value="pro">Pro</option><option value="enterprise">Enterprise</option></select><select aria-label={"Status " + member.email} defaultValue={member.status || "active"} id={"status-" + member.id}><option value="active">Aktif</option><option value="suspended">Ditangguhkan</option></select><button className="account-primary compact" onClick={async () => { const plan = (document.getElementById("plan-" + member.id) as HTMLSelectElement).value; const status = (document.getElementById("status-" + member.id) as HTMLSelectElement).value; if (!window.confirm("Terapkan perubahan paket dan status untuk " + member.email + "? Kuota akan diatur ulang.")) return; setBusy(true); try { await api("POST","update-member",{id:member.id,plan,status},token); await refresh(token); setStatus("Keanggotaan diperbarui."); } catch (error) { setStatus(error instanceof Error ? error.message : "Gagal memperbarui anggota."); } finally { setBusy(false); } }} disabled={busy}>Simpan</button></article>)}{members.length === 0 && <div className="account-panel">Belum ada data anggota untuk ditampilkan.</div>}</div></>}
            <p className="account-status" role="status">{status}</p>
          </section>
        </div>
      )}
    </main>
  );
}
