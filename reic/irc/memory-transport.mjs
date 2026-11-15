export function createMemoryIRCTransport() {
  const listeners = new Set();
  let closed = false;
  return Object.freeze({
    publish(message) {
      if (closed) throw new Error("Transport RILE IRC sudah ditutup.");
      for (const listener of [...listeners]) {
        try { listener(message); } catch { /* subscriber terisolasi */ }
      }
    },
    subscribe(listener) {
      if (closed || typeof listener !== "function") throw new TypeError("Subscriber transport tidak valid.");
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    close() { closed = true; listeners.clear(); },
    get subscriberCount() { return listeners.size; }
  });
}
