export function createREICEventBus({ maxListeners = 100, maxHistory = 500 } = {}) {
  const listeners = new Map();
  const history = [];
  let sequence = 0;

  return Object.freeze({
    subscribe(topic, listener) {
      if (typeof listener !== "function") {
        throw TypeError("Listener harus berupa fungsi.");
      }
      const set = listeners.get(topic) ?? new Set();
      if (set.size >= maxListeners) {
        throw Error("Batas listener tercapai.");
      }
      set.add(listener);
      listeners.set(topic, set);
      return () => {
        set.delete(listener);
        if (!set.size) listeners.delete(topic);
      };
    },

    publish(topic, payload = {}) {
      const event = Object.freeze({
        id: ++sequence,
        topic,
        at: new Date().toISOString(),
        payload: structuredClone(payload)
      });
      history.push(event);
      if (history.length > maxHistory) history.shift();

      for (const listener of listeners.get(topic) ?? []) {
        try {
          listener(event);
        } catch {
          // A subscriber must not interrupt delivery to other listeners.
        }
      }
      for (const listener of listeners.get("*") ?? []) {
        try {
          listener(event);
        } catch {
          // Wildcard subscribers are isolated in the same way.
        }
      }
      return event;
    },

    historyFor(topic) {
      return history
        .filter((event) => !topic || event.topic === topic)
        .map((event) => structuredClone(event));
    },

    listenerCount(topic) {
      return listeners.get(topic)?.size ?? 0;
    }
  });
}
