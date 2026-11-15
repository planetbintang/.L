(() => {
  'use strict';
  const panel = document.querySelector('.workspace-panel.ai-panel[data-workspace-panel="ai"]');
  if (!panel || document.getElementById('reicAutoBuilderCenter')) return;
  const shell = document.createElement('section');
  shell.id = 'reicAutoBuilderCenter';
  shell.className = 'reic-autobuilder-center';
  shell.setAttribute('aria-label', 'REIC AI AutoBuilder');
  shell.innerHTML = `
    <style>
      .reic-autobuilder-center{margin:0 0 1.2rem;padding:clamp(14px,2vw,22px);border:1px solid #c9dcf5;background:linear-gradient(145deg,#fff,#f2f7ff);color:#17345c}
      .reic-ab-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap}
      .reic-ab-kicker{font-size:10px;font-weight:800;letter-spacing:.16em;color:#1767bf}
      .reic-ab-head h3{margin:5px 0;font-size:clamp(20px,3vw,28px);color:#123d78}
      .reic-ab-head p,.reic-ab-card p{margin:5px 0;color:#55708f;line-height:1.55;font-size:13px}
      .reic-ab-pill{padding:6px 9px;border:1px solid #a9c8ef;background:#eaf3ff;color:#1557a4;font-size:10px;font-weight:800;letter-spacing:.08em}
      .reic-ab-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:9px;margin:15px 0}
      .reic-ab-card{padding:12px;border:1px solid #d7e4f5;background:#fff;min-width:0}
      .reic-ab-card small{display:block;color:#67809d;font-size:10px;font-weight:800;letter-spacing:.08em}
      .reic-ab-card b{display:block;margin:6px 0;color:#174e91;font-size:15px}
      .reic-ab-actions{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}
      .reic-ab-actions a,.reic-ab-actions button{display:inline-flex;align-items:center;justify-content:center;padding:9px 12px;border:1px solid #1767bf;background:#1767bf;color:#fff;text-decoration:none;font:700 12px/1.2 system-ui,sans-serif;cursor:pointer}
      .reic-ab-actions a.secondary{background:#fff;color:#17569a;border-color:#b8cde8}
      .reic-ab-stages{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:7px;counter-reset:stage}
      .reic-ab-stage{padding:9px;border-left:3px solid #75a8e8;background:#f5f9ff;font-size:11px;color:#355778}
      .reic-ab-stage b{display:block;margin-bottom:3px;color:#174e91}
      .reic-ab-note{margin-top:12px;padding:10px;border:1px solid #e2d7b5;background:#fffaf0;color:#735b25;font-size:11px;line-height:1.55}
      @media(max-width:600px){.reic-autobuilder-center{padding:12px}.reic-ab-actions a,.reic-ab-actions button{width:100%}}
    </style>
    <div class="reic-ab-head">
      <div><div class="reic-ab-kicker">PLANETBINTANG / REIC CORE / AUTOBUILDER</div><h3>REIC AI · Pusat Pembangunan Otomatis</h3><p>Mesin terjadwal untuk menginventarisasi kode, menyiapkan antrean konversi, dan menghasilkan laporan pembangunan.</p></div>
      <span class="reic-ab-pill">SAFE BUILD PIPELINE</span>
    </div>
    <div class="reic-ab-grid">
      <article class="reic-ab-card"><small>REPOSITORY TARGET</small><b>planetbintang/.L · io</b><p>Checkout terkontrol pada branch pembangunan.</p></article>
      <article class="reic-ab-card"><small>INVENTORY ENGINE</small><b id="reicAbInventoryState">Dipasang</b><p>Menghitung file yang terlacak Git dan mengelompokkan format.</p></article>
      <article class="reic-ab-card"><small>CONVERSION QUEUE</small><b id="reicAbQueueState">Menunggu workflow</b><p>REIC / REICSS / REICJS / REICDB sebagai kandidat konversi.</p></article>
      <article class="reic-ab-card"><small>BUILD POLICY</small><b>Asli tetap aman</b><p>Tidak mengeksekusi kode sumber atau mengganti file asli otomatis.</p></article>
    </div>
    <div class="reic-ab-actions">
      <a href="https://github.com/planetbintang/.L/actions/workflows/reic-autobuilder.yml" target="_blank" rel="noopener noreferrer">Jalankan / lihat AutoBuilder ↗</a>
      <a class="secondary" href="https://github.com/planetbintang/.L/tree/io/reic" target="_blank" rel="noopener noreferrer">Buka spesifikasi REIC ↗</a>
      <a class="secondary" href="https://github.com/planetbintang/.L/tree/io/reic-index" target="_blank" rel="noopener noreferrer">Buka indeks hasil ↗</a>
    </div>
    <div class="reic-ab-stages" aria-label="Tahapan pembangunan otomatis">
      <div class="reic-ab-stage"><b>01 · INVENTARIS</b>Daftar file terlacak dan klasifikasi ekstensi.</div>
      <div class="reic-ab-stage"><b>02 · ANALISIS</b>Deteksi duplikasi, dependensi, dan risiko.</div>
      <div class="reic-ab-stage"><b>03 · KONVERSI</b>Batch terbatas ke format REIC terisolasi.</div>
      <div class="reic-ab-stage"><b>04 · VALIDASI</b>Uji sintaks, tautan, aset, dan regresi.</div>
      <div class="reic-ab-stage"><b>05 · REVIEW</b>Persetujuan sebelum perubahan sumber.</div>
      <div class="reic-ab-stage"><b>06 · PUBLIKASI</b>Rilis terkontrol dan rollback.</div>
    </div>
    <div class="reic-ab-note"><b>Status cakupan:</b> runner pertama memproses repositori yang sedang di-checkout (.L). Repositori privat lain belum digabungkan otomatis. Integrasi lintas repositori memerlukan token server-side yang disimpan sebagai GitHub Actions secret. Workflow menghasilkan artefak manifest dan antrean, bukan melakukan commit atau deployment otomatis.</div>
  `;
  const aiChat = panel.querySelector('.ai-chat-shell');
  if (aiChat) panel.insertBefore(shell, aiChat);
  else panel.prepend(shell);
})();