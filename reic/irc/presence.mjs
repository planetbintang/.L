export function createIRCPresence(options = {}) {
  const clock=options.clock??(()=>Date.now()), ttl=Math.max(5000,Number(options.ttlMs)||45000), users=new Map();
  return Object.freeze({
    heartbeat(nick,metadata={}) {const name=String(nick).trim();if(!name)throw new TypeError("Nick wajib diisi.");const value={nick:name,lastSeen:clock(),metadata:{...metadata}};users.set(name.toLowerCase(),value);return {...value};},
    online(nick){const value=users.get(String(nick).toLowerCase());return !!value&&clock()-value.lastSeen<ttl;},
    list(){return [...users.values()].filter(item=>clock()-item.lastSeen<ttl).map(item=>({...item,metadata:{...item.metadata}}));},
    sweep(){let removed=0;for(const [key,value] of users)if(clock()-value.lastSeen>=ttl){users.delete(key);removed++;}return removed;}
  });
}
