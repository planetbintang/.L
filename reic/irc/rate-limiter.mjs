export function createIRCRateLimiter(options = {}) {
  const limit = Math.max(1, Math.min(100, Number(options.limit) || 5));
  const windowMs = Math.max(1000, Number(options.windowMs) || 10000);
  const clock = options.clock ?? (() => Date.now());
  const buckets = new Map();
  return Object.freeze({
    consume(identity) {
      const key = String(identity ?? "").trim().toLowerCase();
      if (!key) throw new TypeError("Identitas rate limit wajib diisi.");
      const now = clock();
      const recent = (buckets.get(key) ?? []).filter(time => now - time < windowMs);
      if (recent.length >= limit) { buckets.set(key, recent); return { allowed: false, retryAfterMs: Math.max(0, windowMs - (now - recent[0])) }; }
      recent.push(now); buckets.set(key, recent);
      return { allowed: true, remaining: limit - recent.length };
    },
    clear(identity) { return buckets.delete(String(identity).toLowerCase()); },
    sweep() { for (const [key, times] of buckets) { const keep=times.filter(time=>clock()-time<windowMs); if(keep.length) buckets.set(key,keep); else buckets.delete(key); } },
    get identities() { return buckets.size; }
  });
}
