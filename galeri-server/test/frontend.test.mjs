import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../../galeri/index.html', import.meta.url), 'utf8');

test('GALERI frontend contains separated account modes and remote storage controls', () => {
  for (const id of ['accountPanel', 'galeriAuthForm', 'authModeLogin', 'authModeRegister', 'galeriAuthSubmit', 'galeriLogout', 'galeriRemoteFiles', 'refreshGaleriFiles']) {
    assert.ok(html.includes('id="' + id + '"'), 'missing frontend control: ' + id);
  }
  assert.ok(!html.includes('id="galeriApiBase"'), 'API address must not be requested from public users');
});

test('GALERI frontend calls the authenticated API and uploads bytes to server storage', () => {
  for (const route of ['/api/v1/health', '/api/v1/me', '/api/v1/files', "'/api/v1/'+mode"]) {
    assert.ok(html.includes(route), 'missing API integration: ' + route);
  }
  assert.match(html, /if\(authMode==='login'\)submitGaleriAuth\('login'\)/);
  assert.match(html, /else submitGaleriAuth\('register'\)/);
  assert.match(html, /credentials:\s*'include'/);
  assert.match(html, /method:'PUT',[\s\S]{0,120}body:file/);
  assert.match(html, /loadRemoteFiles/);
});

const adminHtml = await readFile(new URL('../../galeri/admin.html', import.meta.url), 'utf8');
const serviceWorker = await readFile(new URL('../../galeri/service-worker.js', import.meta.url), 'utf8');
const manifest = await readFile(new URL('../../galeri/manifest.webmanifest', import.meta.url), 'utf8');

test('GALERI admin sidebar has an accessible responsive toggle', () => {
  assert.match(adminHtml, /id="sidebarToggle"[^>]*aria-expanded="true"/);
  assert.match(adminHtml, /\.sidebar-collapsed\s*\{/);
  assert.match(adminHtml, /@media\s*\(max-width:\s*850px\)[\s\S]*?\.shell\.sidebar-collapsed/);
  assert.match(adminHtml, /\$\('#sidebarToggle'\)\.addEventListener\('click'/);
  assert.match(adminHtml, /setAttribute\('aria-expanded',String\(!collapsed\)\)/);
  assert.match(adminHtml, /collapsed\?'Buka sidebar':'Ciutkan sidebar'/);
});

test('GALERI admin separates login and registration and exposes core content actions', () => {
  for (const id of ['showLogin', 'showRegister', 'loginForm', 'registerForm', 'sidebarToggle']) {
    assert.ok(adminHtml.includes('id="' + id + '"'), 'missing admin control: ' + id);
  }
  for (const action of ['Upload Gambar', 'Antrean Review', 'Sudah Publish', 'Berkas Dihapus']) {
    assert.ok(adminHtml.includes(action), 'missing admin action: ' + action);
  }
});


test('GALERI public cards and admin uploads support accessible image descriptions', () => {
  const publicHtml = html;
  assert.match(publicHtml, /media\.alt=String\(item\.alt_text\|\|item\.title\)/);
  assert.match(adminHtml, /name="altText" maxlength="300"/);
  assert.match(adminHtml, /altText:fd\.get\('altText'\)/);
});


test('GALERI admin dashboard uses API aggregates instead of loaded-page counts', () => {
  assert.match(adminHtml, /const stats=data\.stats\|\|\{\}/);
  assert.match(adminHtml, /stats\.total/);
  assert.match(adminHtml, /stats\.published/);
  assert.match(adminHtml, /stats\.draft_review/);
});


test('GALERI admin loads audit trail incrementally using server cursors', () => {
  assert.match(adminHtml, /async function loadActivity\(\{append=false\}=\{\}\)/);
  assert.match(adminHtml, /query\.set\('before',activityCursor\)/);
  assert.match(adminHtml, /id="loadMoreActivity"/);
  assert.match(adminHtml, /Muat aktivitas berikutnya/);
  assert.match(adminHtml, /activityRows\.concat\(data\.items\|\|\[\]\)/);
});


test('GALERI admin confirms soft-delete and exposes restore as draft', () => {
  assert.match(adminHtml, /Pindahkan berkas ini ke Berkas Dihapus/);
  assert.match(adminHtml, /Pulihkan sebagai Draf/);
  assert.match(adminHtml, /dataset\.action==='delete'&&\!confirm\(/);
  assert.match(adminHtml, /data-action="restore"/);
  assert.match(adminHtml, /action\(b\.dataset\.id,b\.dataset\.action/);
});


test('GALERI media viewer has dialog semantics and keyboard focus containment', () => {
  assert.match(html, /id="mediaViewer" role="dialog" aria-modal="true"/);
  assert.match(html, /viewer\.querySelectorAll\('button:not\(\[disabled\]\)/);
  assert.match(html, /e\.shiftKey&&document\.activeElement===first/);
  assert.match(html, /e\.key==='Escape'/);
});


test('GALERI public media defers video fetches and asynchronously decodes lazy images', () => {
  assert.match(html, /media\.preload='none'/);
  assert.match(html, /media\.decoding='async'/);
  assert.match(html, /copy\.preload='metadata'/);
  assert.match(html, /loading="lazy" decoding="async"/);
});


test('GALERI PWA caches only the public app shell and never caches API or admin responses', () => {
  assert.match(html, /rel="manifest" href="\.\/manifest\.webmanifest"/);
  assert.match(html, /serviceWorker\.register\('\.\/service-worker\.js'/);
  assert.match(serviceWorker, /url\.pathname\.includes\('\/api\/'\)/);
  assert.match(serviceWorker, /url\.pathname\.endsWith\('\/admin\.html'\)/);
  assert.match(serviceWorker, /request\.mode === 'navigate'/);
  assert.match(manifest, /"scope": "\.\/"/);
  assert.match(manifest, /"display": "standalone"/);
});


test('GALERI search and category filters include both photo and video collections', () => {
  assert.match(html, /function getCards\(\)\{return \$\('#feed \.tile,#videoFeed \.tile'\)\}/);
  assert.match(html, /cards\.filter\(c=>c\.parentElement===videoFeed\)/);
  assert.match(html, /cards\.filter\(c=>c\.parentElement===feed\)/);
  assert.match(html, /function filterItems\(\)/);
});

test('GALERI distinguishes unavailable, empty, successful, and failed public feed states from demo samples', () => {
  assert.match(html, /id="publishedFeedStatus" class="hint" role="status" aria-live="polite"/);
  assert.match(html, /API publik belum dikonfigurasi[\s\S]*?konten pengguna tidak disimulasikan/);
  assert.match(html, /Feed publik aktif[\s\S]*?Sampel DEMO tetap diberi label terpisah/);
  assert.match(html, /belum ada konten pengguna yang diterbitkan/);
  assert.match(html, /Feed publik gagal dimuat[\s\S]*?koleksi DEMO yang tersedia tetap diberi label sampel/);
  assert.match(html, /data-demo-sample/);
});
