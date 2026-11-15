export function createIRCModeration(options = {}) {
  const clock=options.clock ?? (()=>Date.now()), entries=new Map();
  function key(channel,nick){return String(channel).toLowerCase()+"|"+String(nick).toLowerCase();}
  return Object.freeze({
    mute(channel,nick,actor,reason="",durationMs=0) {
      const until=durationMs>0?clock()+durationMs:null, record={channel,nick,actor,reason:String(reason).slice(0,300),until,createdAt:clock()};
      entries.set(key(channel,nick),record); return Object.freeze({...record});
    },
    unmute(channel,nick){return entries.delete(key(channel,nick));},
    isMuted(channel,nick){const item=entries.get(key(channel,nick)); if(!item)return false; if(item.until!==null&&item.until<=clock()){entries.delete(key(channel,nick));return false;} return true;},
    list(){return [...entries.values()].map(item=>({...item}));}
  });
}
