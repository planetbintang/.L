export function createIRCPermissionPolicy(options = {}) {
  const canJoin = options.canJoin ?? (() => true);
  const canSend = options.canSend ?? (() => true);
  const maxChannelsPerUser = Math.max(1, Math.min(100, Number(options.maxChannelsPerUser) || 20));
  return Object.freeze({
    canJoin(user, channel, membershipCount) {
      if (membershipCount >= maxChannelsPerUser) return { allowed: false, reason: "Batas kanal pengguna tercapai." };
      return canJoin(user, channel) === true ? { allowed: true } : { allowed: false, reason: "Izin bergabung ditolak." };
    },
    canSend(user, channel, message) {
      return canSend(user, channel, message) === true ? { allowed: true } : { allowed: false, reason: "Izin mengirim pesan ditolak." };
    }
  });
}
