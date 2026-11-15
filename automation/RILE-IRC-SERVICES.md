# RILE IRC Services — paket lanjutan REIC

Paket ini menambahkan service layer di atas core IRC internal.

Komponen: rate limiter, command router allowlist, moderation mute, topic registry, presence heartbeat, message store berbatas retensi, audit log, message filter, dan service facade. Entry point `reic/irc/index.mjs` mengekspor API baru.

Service facade menghubungkan core dengan filter, rate limit, moderation, history, dan audit. Penyimpanan pesan masih adapter memori proses; belum persisten lintas restart. Presence masih memori proses. Command router tidak menjalankan shell atau kode arbitrer.

Uji dengan `node --test tests/rile-irc-*.test.mjs`.
