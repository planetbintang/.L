import { normalizeChannel, normalizeNick } from "./protocol.mjs";
export function createChannelRegistry() {
  const channels = new Map();
  function ensure(channel) {
    const name = normalizeChannel(channel);
    if (!channels.has(name)) channels.set(name, new Map());
    return channels.get(name);
  }
  return Object.freeze({
    join(channel, nick) {
      const members = ensure(channel), user = normalizeNick(nick);
      members.set(user.toLowerCase(), user);
      return [...members.values()];
    },
    leave(channel, nick) {
      const members = channels.get(normalizeChannel(channel));
      if (!members) return [];
      members.delete(normalizeNick(nick).toLowerCase());
      if (!members.size) channels.delete(normalizeChannel(channel));
      return members ? [...members.values()] : [];
    },
    has(channel, nick) {
      return channels.get(normalizeChannel(channel))?.has(normalizeNick(nick).toLowerCase()) ?? false;
    },
    members(channel) { return [...(channels.get(normalizeChannel(channel))?.values() ?? [])]; },
    channelsFor(nick) {
      const key = normalizeNick(nick).toLowerCase();
      return [...channels.entries()].filter(([, members]) => members.has(key)).map(([name]) => name);
    },
    snapshot() { return [...channels.entries()].map(([name, members]) => ({ name, members: [...members.values()] })); }
  });
}
