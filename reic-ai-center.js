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

  const connector = document.createElement('section');
  connector.id = 'reicUniversalConnector';
  connector.className = 'reic-universal-connector';
  connector.setAttribute('aria-label', 'REIC Universal Component Connector');
  connector.innerHTML = `
    <style>
      .reic-universal-connector{margin:14px 0;padding:clamp(14px,2vw,20px);border:1px solid #c9e0e9;background:linear-gradient(145deg,#fff,#f1fbfc);color:#153c4a}
      .reic-uc-head{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;flex-wrap:wrap}
      .reic-uc-head h3{margin:4px 0;color:#12546b;font-size:clamp(18px,2.6vw,24px)}
      .reic-uc-head p{margin:5px 0;color:#54717b;font-size:12px;line-height:1.5}
      .reic-uc-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(185px,1fr));gap:8px;margin:14px 0}
      .reic-uc-item{border:1px solid #d6e7eb;background:#fff;padding:11px;min-width:0}
      .reic-uc-item b{display:block;color:#14566b;font-size:13px}
      .reic-uc-item small{display:block;margin:5px 0;color:#637d85;font-size:11px;line-height:1.4}
      .reic-uc-state{font-size:10px;font-weight:800;letter-spacing:.04em;color:#56717a}
      .reic-uc-actions{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
      .reic-uc-actions button{min-height:40px;padding:8px 10px;border:1px solid #1b7891;background:#1b7891;color:#fff;font:700 11px system-ui;cursor:pointer}
      .reic-uc-actions button:disabled{opacity:.45;cursor:not-allowed}
      .reic-uc-actions button.secondary{background:#fff;color:#17647a}
      .reic-uc-log{min-height:38px;padding:10px;border:1px solid #d7e7eb;background:#f8fcfd;color:#345c67;font-size:11px;line-height:1.5;overflow-wrap:anywhere}
      .reic-uc-warning{margin-top:10px;padding:10px;border:1px solid #eadbb4;background:#fffaf0;color:#735d2d;font-size:11px;line-height:1.55}
      .reic-uc-badge{padding:5px 8px;border:1px solid #b8dbe3;background:#eaf8fa;color:#17647a;font-size:10px;font-weight:800}
      @media(max-width:600px){.reic-uc-actions button{flex:1 1 100%}}
    </style>
    <div class="reic-uc-head"><div><div class="reic-ab-kicker">REIC / UNIVERSAL CONNECTOR</div><h3>Hub Komponen Internet & Perangkat</h3><p>Deteksi kemampuan browser, minta izin saat dibutuhkan, dan uji koneksi perangkat secara langsung.</p></div><span class="reic-uc-badge" id="reicUcSecure">MEMERIKSA KONTEKS</span></div>
    <div class="reic-uc-grid" id="reicUcGrid">
      <article class="reic-uc-item" data-cap="camera"><b>Kamera & Mikrofon</b><small>Media input melalui browser.</small><span class="reic-uc-state">Memeriksa…</span><div class="reic-uc-actions"><button data-action="media">Minta izin & uji</button></div></article>
      <article class="reic-uc-item" data-cap="location"><b>Lokasi Perangkat</b><small>Koordinat hanya diminta setelah tindakan pengguna.</small><span class="reic-uc-state">Memeriksa…</span><div class="reic-uc-actions"><button data-action="location">Minta izin</button></div></article>
      <article class="reic-uc-item" data-cap="usb"><b>USB</b><small>Perangkat USB yang didukung browser.</small><span class="reic-uc-state">Memeriksa…</span><div class="reic-uc-actions"><button data-action="usb">Pilih perangkat</button></div></article>
      <article class="reic-uc-item" data-cap="hid"><b>HID</b><small>Perangkat input khusus seperti kontroler tertentu.</small><span class="reic-uc-state">Memeriksa…</span><div class="reic-uc-actions"><button data-action="hid">Pilih perangkat</button></div></article>
      <article class="reic-uc-item" data-cap="serial"><b>Serial</b><small>Perangkat serial, mikrokontroler, dan perangkat sejenis.</small><span class="reic-uc-state">Memeriksa…</span><div class="reic-uc-actions"><button data-action="serial">Pilih port</button></div></article>
      <article class="reic-uc-item" data-cap="bluetooth"><b>Bluetooth LE</b><small>Perangkat Bluetooth Low Energy yang kompatibel.</small><span class="reic-uc-state">Memeriksa…</span><div class="reic-uc-actions"><button data-action="bluetooth">Pilih perangkat</button></div></article>
      <article class="reic-uc-item" data-cap="midi"><b>MIDI</b><small>Instrumen dan perangkat MIDI.</small><span class="reic-uc-state">Memeriksa…</span><div class="reic-uc-actions"><button data-action="midi">Minta akses</button></div></article>
      <article class="reic-uc-item" data-cap="screen"><b>Berbagi Layar</b><small>Memilih layar atau jendela untuk sesi aktif.</small><span class="reic-uc-state">Memeriksa…</span><div class="reic-uc-actions"><button data-action="screen">Pilih layar</button></div></article>
      <article class="reic-uc-item" data-cap="files"><b>Pemilih File</b><small>Memilih file secara manual; tidak mengunggah otomatis.</small><span class="reic-uc-state">Memeriksa…</span><div class="reic-uc-actions"><button data-action="files">Pilih file</button></div></article>
      <article class="reic-uc-item" data-cap="clipboard"><b>Clipboard</b><small>Membaca teks clipboard setelah izin browser.</small><span class="reic-uc-state">Memeriksa…</span><div class="reic-uc-actions"><button data-action="clipboard">Uji baca teks</button></div></article>
      <article class="reic-uc-item" data-cap="gamepad"><b>Gamepad</b><small>Mendeteksi kontroler yang aktif dan diizinkan browser.</small><span class="reic-uc-state">Memeriksa…</span><div class="reic-uc-actions"><button data-action="gamepad">Periksa kontroler</button></div></article>
      <article class="reic-uc-item" data-cap="network"><b>Jaringan Internet</b><small>Status koneksi perangkat menurut browser.</small><span class="reic-uc-state">Memeriksa…</span><div class="reic-uc-actions"><button data-action="network">Periksa jaringan</button></div></article>
    </div>
    <div class="reic-uc-log" id="reicUcLog" role="status" aria-live="polite">Belum ada koneksi yang diminta. Pilih tindakan pada komponen yang ingin digunakan.</div>
    <div class="reic-uc-warning"><b>Batas keamanan:</b> browser tidak dapat mengakses seluruh perangkat, aplikasi, port, atau layanan internet secara universal. API perangkat hanya aktif jika browser/OS mendukungnya, halaman menggunakan HTTPS, dan pengguna menyetujui dialog izin. Komponen eksternal memerlukan API resmi, CORS, autentikasi, dan integrasi khusus. Jangan memasukkan token rahasia ke halaman publik.</div>
  `;
  const ucGrid = connector.querySelector('#reicUcGrid');
  const ucLog = connector.querySelector('#reicUcLog');
  const setLog = (message) => { ucLog.textContent = message; };
  const caps = {
    camera: () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia),
    location: () => !!navigator.geolocation,
    usb: () => !!navigator.usb,
    hid: () => !!navigator.hid,
    serial: () => !!navigator.serial,
    bluetooth: () => !!navigator.bluetooth,
    midi: () => !!navigator.requestMIDIAccess,
    screen: () => !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia),
    files: () => !!(window.showOpenFilePicker || document.createElement('input').type === 'file'),
    clipboard: () => !!(navigator.clipboard && navigator.clipboard.readText),
    gamepad: () => !!navigator.getGamepads,
    network: () => ('onLine' in navigator)
  };
  connector.querySelector('#reicUcSecure').textContent = window.isSecureContext ? 'SECURE CONTEXT / HTTPS' : 'HTTPS DIPERLUKAN';
  Object.entries(caps).forEach(([name, test]) => {
    const card = ucGrid.querySelector('[data-cap="' + name + '"]');
    const available = test();
    card.querySelector('.reic-uc-state').textContent = available ? 'TERSEDIA DI BROWSER' : 'TIDAK DIDUKUNG / DIBLOKIR';
    const button = card.querySelector('button');
    if (!available) button.disabled = true;
  });
  const report = (label, detail) => setLog(label + ': ' + detail);
  ucGrid.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button || button.disabled) return;
    const action = button.dataset.action;
    button.disabled = true;
    try {
      if (action === 'media') {
        const stream = await navigator.mediaDevices.getUserMedia({audio:true, video:true});
        const tracks = stream.getTracks();
        tracks.forEach(track => track.stop());
        report('Kamera & mikrofon', 'Izin diberikan. Uji selesai dan semua track langsung dihentikan; tidak ada rekaman disimpan.');
      } else if (action === 'location') {
        await new Promise((resolve, reject) => navigator.geolocation.getCurrentPosition(
          () => resolve(), error => reject(error), {timeout:12000, maximumAge:0}
        ));
        report('Lokasi', 'Izin dan pengambilan lokasi berhasil. Koordinat tidak ditampilkan atau disimpan.');
      } else if (action === 'usb') {
        const device = await navigator.usb.requestDevice({filters:[]});
        report('USB', 'Perangkat dipilih: ' + (device.productName || 'perangkat USB') + '. Belum membuka atau mengirim data.');
      } else if (action === 'hid') {
        const devices = await navigator.hid.requestDevice({filters:[]});
        report('HID', devices.length ? devices.length + ' perangkat dipilih. Belum membaca input.' : 'Tidak ada perangkat dipilih.');
      } else if (action === 'serial') {
        const port = await navigator.serial.requestPort();
        report('Serial', port ? 'Port dipilih. Belum membuka port atau mengirim data.' : 'Tidak ada port dipilih.');
      } else if (action === 'bluetooth') {
        const device = await navigator.bluetooth.requestDevice({acceptAllDevices:true});
        report('Bluetooth', 'Perangkat dipilih: ' + (device.name || 'perangkat Bluetooth') + '. Belum memasangkan atau membaca karakteristik.');
      } else if (action === 'midi') {
        const access = await navigator.requestMIDIAccess({sysex:false});
        report('MIDI', 'Akses diberikan. Input tersedia: ' + access.inputs.size + '; output tersedia: ' + access.outputs.size + '. SysEx dinonaktifkan.');
      } else if (action === 'screen') {
        const stream = await navigator.mediaDevices.getDisplayMedia({video:true});
        stream.getTracks().forEach(track => track.stop());
        report('Berbagi layar', 'Izin sesi diberikan. Track langsung dihentikan; tidak ada tangkapan layar disimpan.');
      } else if (action === 'files') {
        if (window.showOpenFilePicker) {
          const handles = await window.showOpenFilePicker({multiple:true});
          report('Pemilih file', handles.length + ' file dipilih. File tidak diunggah atau diubah.');
        } else {
          const input = document.createElement('input');
          input.type = 'file'; input.multiple = true;
          input.addEventListener('change', () => report('Pemilih file', (input.files?.length || 0) + ' file dipilih. File tidak diunggah.'), {once:true});
          input.click();
          report('Pemilih file', 'Dialog file dibuka oleh browser.');
        }
      } else if (action === 'clipboard') {
        const value = await navigator.clipboard.readText();
        report('Clipboard', value ? 'Teks berhasil dibaca (' + value.length + ' karakter); isi tidak ditampilkan atau disimpan.' : 'Clipboard teks kosong.');
      } else if (action === 'gamepad') {
        const pads = Array.from(navigator.getGamepads()).filter(Boolean);
        report('Gamepad', pads.length + ' kontroler terdeteksi. Tombol dan sumbu tidak direkam.');
      } else if (action === 'network') {
        report('Jaringan', navigator.onLine ? 'Browser melaporkan online. Ini bukan verifikasi bahwa setiap layanan internet dapat dijangkau.' : 'Browser melaporkan offline.');
      }
    } catch (error) {
      report('Tidak tersambung', error && error.message ? error.message : 'Permintaan dibatalkan atau ditolak.');
    } finally {
      button.disabled = false;
    }
  });
  const refreshNetwork = () => {
    const state = connector.querySelector('[data-cap="network"] .reic-uc-state');
    if (state) state.textContent = navigator.onLine ? 'BROWSER ONLINE' : 'BROWSER OFFLINE';
  };
  window.addEventListener('online', refreshNetwork);
  window.addEventListener('offline', refreshNetwork);
  refreshNetwork();

  const aiChat = panel.querySelector('.ai-chat-shell');
  if (aiChat) panel.insertBefore(shell, aiChat);
  else panel.prepend(shell);
})();