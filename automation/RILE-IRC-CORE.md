# RILE IRC Core — REIC subsystem

Status: core kanal dan pesan transport-agnostik telah ditambahkan pada branch `io`.

## Komponen fisik
- `reic/irc/protocol.mjs`: normalisasi identitas/kanal dan validasi pesan.
- `reic/irc/policy.mjs`: hook otorisasi join/send dan batas kanal per pengguna.
- `reic/irc/channel-registry.mjs`: registry keanggotaan kanal.
- `reic/irc/memory-transport.mjs`: transport pub/sub dalam proses.
- `reic/irc/rile-irc-core.mjs`: orkestrasi join, part, send, history, subscribe.
- `reic/irc/index.mjs`: entrypoint ekspor publik.

## API ringkas
Import `createRILEIRC` dari `reic/irc/index.mjs`, lalu gunakan `join`, `send`, `part`, `members`, `channels`, `history`, dan `subscribe`.

## Batasan dan keamanan
Implementasi ini adalah core IRC internal dalam satu proses, bukan server IRC publik dan belum menyediakan WebSocket, autentikasi akun, moderasi persisten, atau sinkronisasi lintas perangkat. Transport dapat diganti dengan adapter backend; jangan mengekspos endpoint tanpa autentikasi, rate limit, validasi origin, dan audit.
