# AIREBER — Rencana Implementasi

## Pendekatan
AIREBER dibangun sebagai workspace AI berbasis React/Express/tRPC/Drizzle. UI menggunakan pola chat modern: sidebar gelap untuk navigasi dan percakapan, area kerja terang untuk prompt utama, panel konteks GitHub, dan activity feed. Backend menyimpan chat, pesan, repositori yang terhubung, dokumen RAG, serta semua aktivitas ke MySQL. Model LLM dipanggil server-side melalui helper platform; tidak ada API key provider di browser.

GitHub menjadi sumber konteks dan eksekusi. Search code/read file memakai GitHub REST API; ketika token server tersedia, AI dapat mengindeks hasil pencarian terpilih dan menulis file melalui Contents API pada branch `io`. Operasi tulis membuat branch bila belum ada, mengambil SHA file saat diperlukan, mengirim commit, lalu menulis event audit. Tanpa token, UI tetap menjelaskan status koneksi dan fitur baca publik dapat digunakan, tetapi operasi tulis tidak dipalsukan.

## Struktur proyek
- `client/src/pages/Home.tsx`: shell workspace AIREBER, chat, composer, panel repositori dan aktivitas.
- `client/src/index.css`: sistem visual navy/cream, tipografi, komponen chat dan responsif.
- `server/routers.ts`: prosedur tRPC chat, history, aktivitas, GitHub index dan write.
- `server/github.ts`: adapter REST GitHub, branch `io`, pencarian kode dan Contents API.
- `server/db.ts`: query persisten untuk percakapan, pesan, repositori dan aktivitas.
- `drizzle/schema.ts`: tabel domain AIREBER di atas tabel users scaffold.
- `public/manus-routes.json`: manifest route untuk Webdev.

## Design

### Opsi gaya
- **Command center editorial** (0.07): dashboard gelap dengan panel cream, aksen cobalt, dan status operasional yang tegas.
- **Soft glass AI** (0.08): permukaan blur dan gradien lavender yang menekankan percakapan.
- **Terminal monochrome** (0.06): hitam-putih, monospace, dan aksen hijau.

**Pilihan:** Command center editorial.

- **Design Movement:** editorial SaaS command center—ketenangan Linear bertemu ketegasan GitHub Desktop.
- **Core Principles:** fokus pada satu tindakan utama; konteks selalu terlihat; status kerja dapat dipercaya; padat namun tidak sesak.
- **Color Philosophy:** navy hampir hitam memberi rasa aman untuk operasi kode, cream menjaga area chat tetap manusiawi, dan cobalt menjadi sinyal aksi/keputusan.
- **Layout Paradigm:** sidebar tetap sebagai rail navigasi, konten chat memakai kolom baca sempit, dan rail konteks kanan muncul sebagai lapisan kerja—not grid kartu simetris.
- **Signature Elements:** wordmark AIREBER dengan titik cobalt; pill status “GitHub RAG active”; timeline activity dengan garis vertikal; composer seperti command dock.
- **Interaction Philosophy:** setiap aksi memberi feedback status dan menulis jejak ke Activity; hover ringan, fokus jelas, tidak ada animasi dekoratif yang memperlambat kerja.
- **Animation:** transisi 160–220ms untuk sidebar/panel; message muncul dengan fade-up halus; loading memakai titik kecil, bukan spinner besar.
- **Typography System:** Inter/system sans untuk UI; JetBrains Mono fallback untuk path, branch, metadata kode. Heading compact semibold, body 14–15px.
- **Brand Essence:** “AI workspace yang mengubah konteks GitHub menjadi perubahan kode yang bisa dilacak.” Tegas, terampil, dapat diaudit.
- **Brand Voice:** headline: “Build with context.” CTA: “Ask AIREBER to inspect the repo.”
- **Wordmark & Logo:** monogram titik-tiga “A.” dalam kotak rounded dengan orbit kecil sebagai tanda reasoning dan repositori.
- **Signature Brand Color:** cobalt `#4763FF`.
