# AIREBER — Outcome Produk

## Workspace AI bergaya ChatGPT
- [ ] AIREBER menjadi item utama navigasi dan halaman awal memiliki sidebar percakapan, header workspace, prompt utama di tengah, serta area konteks GitHub.
- [ ] Pengguna dapat menulis prompt, mengirimkannya, melihat state berpikir, menerima jawaban AI yang dirender sebagai Markdown, dan memulai chat baru.
- [ ] Navigasi memuat Workspace, GitHub RAG, Activity, Settings, serta profil/status koneksi.

## Chat dan riwayat persisten
- [ ] Seluruh percakapan dan pesan disimpan permanen ke database dengan conversation id, role, isi, waktu, dan scope repositori.
- [ ] Sidebar menampilkan percakapan tersimpan terbaru dan Activity menampilkan tindakan chat, index, read, write, dan error.
- [ ] Visitor anonim tetap dapat memakai workspace melalui actor key yang stabil; user terautentikasi dapat memakai sesi Manus bila tersedia.

## GitHub RAG nyata
- [ ] Sistem menyediakan status koneksi, daftar repositori, branch aktif `io`, jumlah file terindeks, dan waktu sinkronisasi.
- [ ] Backend memakai GitHub REST API untuk code search/read, menyusun konteks terpilih ke prompt LLM, dan mencatat sumber file/repo sebagai citation.
- [ ] Tanpa token GitHub, sistem tidak mengklaim telah membaca repositori; UI menjelaskan konfigurasi yang dibutuhkan dan operasi baca publik tetap dibatasi oleh API.

## Operasi kode yang dapat diaudit
- [ ] Sistem memiliki jalur backend untuk membuat folder/file, mengubah file, memperbaiki kode, dan menulis commit melalui GitHub Contents API pada branch `io`.
- [ ] Setiap perubahan kode menghasilkan activity log dengan repo, path, branch, commit/message, status, dan waktu.
- [ ] Operasi berbahaya tidak dieksekusi diam-diam: endpoint write membutuhkan eksplisit `confirm: true` dan token server; UI menampilkan status/hasil operasi.

## Delivery dan publish
- [ ] Route manifest tersedia untuk `/`.
- [ ] Aplikasi berjalan pada Webdev Preview, lolos diagnostics/typecheck, dan source siap disimpan ke branch publikasi melalui konfigurasi Webdev/GitHub.
