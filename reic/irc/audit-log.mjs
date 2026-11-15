export function createIRCAuditLog(options = {}) {
  const max=Math.max(10,Math.min(10000,Number(options.maxEvents)||2000)), clock=options.clock??(()=>Date.now()), events=[];
  return Object.freeze({
    record(type,actor,details={}){if(!/^[a-z][a-z0-9._-]{1,63}$/.test(type))throw new TypeError("Jenis audit tidak valid.");const event=Object.freeze({id:(options.idFactory??(()=>String(events.length+1)))(),type,actor:String(actor??"system"),details:structuredClone(details),at:new Date(clock()).toISOString()});events.push(event);if(events.length>max)events.shift();return event;},
    list(type){return events.filter(item=>!type||item.type===type).map(item=>structuredClone(item));},
    get size(){return events.length;}
  });
}
