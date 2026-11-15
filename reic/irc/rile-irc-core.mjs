import { createMessage, normalizeChannel, normalizeNick } from "./protocol.mjs";
import { createChannelRegistry } from "./channel-registry.mjs";
import { createIRCPermissionPolicy } from "./policy.mjs";
import { createMemoryIRCTransport } from "./memory-transport.mjs";

export function createRILEIRC(options = {}) {
  const registry = options.registry ?? createChannelRegistry();
  const policy = options.policy ?? createIRCPermissionPolicy(options.permissions);
  const transport = options.transport ?? createMemoryIRCTransport();
  const clock = options.clock ?? (() => Date.now());
  let sequence = 0;
  const idFactory = options.idFactory ?? (() => "rile-irc-" + (++sequence));
  const historyLimit = Math.max(1, Math.min(1000, Number(options.historyLimit) || 100));
  const history = [];
  const listeners = new Set();
  const unsubscribeTransport = transport.subscribe(message => {
    history.push(message);
    if (history.length > historyLimit) history.splice(0, history.length - historyLimit);
    for (const listener of [...listeners]) { try { listener(message); } catch { /* listener terisolasi */ } }
  });
  return Object.freeze({
    join(channelInput, nickInput) {
      const channel = normalizeChannel(channelInput), nick = normalizeNick(nickInput);
      const decision = policy.canJoin(nick, channel, registry.channelsFor(nick).length);
      if (!decision.allowed) throw new Error(decision.reason);
      const members = registry.join(channel, nick);
      const event = createMessage({ channel, sender: "RILE", kind: "system", text: nick + " bergabung." }, idFactory, clock);
      transport.publish(event);
      return Object.freeze({ channel, nick, members });
    },
    part(channelInput, nickInput) {
      const channel = normalizeChannel(channelInput), nick = normalizeNick(nickInput);
      if (!registry.has(channel, nick)) return false;
      registry.leave(channel, nick);
      transport.publish(createMessage({ channel, sender: "RILE", kind: "system", text: nick + " meninggalkan kanal." }, idFactory, clock));
      return true;
    },
    send(input) {
      const channel = normalizeChannel(input.channel), sender = normalizeNick(input.sender);
      if (!registry.has(channel, sender)) throw new Error("Pengguna harus bergabung sebelum mengirim pesan.");
      const decision = policy.canSend(sender, channel, input);
      if (!decision.allowed) throw new Error(decision.reason);
      const message = createMessage({ ...input, channel, sender }, idFactory, clock);
      transport.publish(message);
      return message;
    },
    members: channel => registry.members(channel),
    channels: () => registry.snapshot(),
    history(channel, limit = historyLimit) {
      const name = normalizeChannel(channel);
      return history.filter(item => item.channel === name).slice(-Math.max(1, Math.min(historyLimit, Number(limit) || historyLimit)));
    },
    subscribe(listener) {
      if (typeof listener !== "function") throw new TypeError("Listener harus berupa fungsi.");
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    close() { unsubscribeTransport(); listeners.clear(); transport.close?.(); }
  });
}
