export const MAX_MESSAGE_LENGTH = 2000;
export const MAX_NICK_LENGTH = 32;
export const MAX_CHANNEL_LENGTH = 64;

export function normalizeNick(value) {
  const nick = String(value ?? "").trim();
  if (!/^[A-Za-z][A-Za-z0-9_\\-[\\]{}^]{0,31}$/.test(nick)) throw new TypeError("Nama pengguna RILE IRC tidak valid.");
  return nick;
}
export function normalizeChannel(value) {
  const channel = String(value ?? "").trim();
  if (!/^#[A-Za-z0-9][A-Za-z0-9._-]{0,62}$/.test(channel)) throw new TypeError("Nama kanal harus diawali # dan memakai karakter yang diizinkan.");
  return channel;
}
export function createMessage(input, idFactory, clock) {
  const text = String(input.text ?? "").trim();
  if (!text || text.length > MAX_MESSAGE_LENGTH) throw new RangeError("Pesan harus berisi 1–2000 karakter.");
  const kind = input.kind ?? "message";
  if (!["message", "notice", "system"].includes(kind)) throw new TypeError("Jenis pesan tidak dikenal.");
  return Object.freeze({
    id: idFactory(), channel: normalizeChannel(input.channel),
    sender: normalizeNick(input.sender), text, kind,
    createdAt: new Date(clock()).toISOString()
  });
}
