export function createIRCCommandRouter(options = {}) {
  const handlers = new Map();
  const canRun = options.canRun ?? (() => true);
  return Object.freeze({
    register(name, handler) {
      const key=String(name).toLowerCase();
      if(!/^[a-z][a-z0-9-]{0,31}$/.test(key) || typeof handler!=="function") throw new TypeError("Pendaftaran perintah tidak valid.");
      if(handlers.has(key)) throw new Error("Perintah sudah terdaftar: "+key);
      handlers.set(key,handler); return () => handlers.delete(key);
    },
    async dispatch(context, line) {
      const input=String(line ?? "").trim();
      if(!input.startsWith("/")) return { handled:false };
      const [raw,...args]=input.slice(1).split(/\s+/);
      const name=(raw ?? "").toLowerCase(), handler=handlers.get(name);
      if(!handler) return { handled:true, ok:false, error:"Perintah tidak dikenal." };
      if(!canRun(context,name)) return { handled:true, ok:false, error:"Izin perintah ditolak." };
      return { handled:true, ok:true, result:await handler(context,args) };
    },
    list() { return [...handlers.keys()].sort(); }
  });
}
