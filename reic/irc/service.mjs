import { createIRCRateLimiter } from "./rate-limiter.mjs";
import { createIRCModeration } from "./moderation.mjs";
import { createIRCMessageFilter } from "./message-filter.mjs";
import { createIRCMessageStore } from "./message-store.mjs";
import { createIRCAuditLog } from "./audit-log.mjs";
export function createRILEIRCService(options = {}) {
  const core=options.core;
  if(!core||typeof core.send!=="function"||typeof core.join!=="function")throw new TypeError("Service membutuhkan RILE IRC core.");
  const limiter=options.limiter??createIRCRateLimiter(options.rateLimit);
  const moderation=options.moderation??createIRCModeration(options.moderationOptions);
  const filter=options.filter??createIRCMessageFilter(options.filterOptions);
  const store=options.store??createIRCMessageStore(options.storeOptions);
  const audit=options.audit??createIRCAuditLog(options.auditOptions);
  const stop=core.subscribe(message=>{store.append(message);audit.record("message.received",message.sender,{channel:message.channel,id:message.id});});
  return Object.freeze({
    join(channel,nick){const result=core.join(channel,nick);audit.record("channel.join",nick,{channel});return result;},
    send(input){if(moderation.isMuted(input.channel,input.sender))throw new Error("Pengguna sedang dibisukan.");const rate=limiter.consume(input.sender);if(!rate.allowed)throw new Error("Terlalu banyak pesan; coba lagi setelah "+rate.retryAfterMs+" ms.");const checked=filter.inspect(input.text);if(!checked.allowed)throw new Error(checked.reason);const message=core.send({...input,text:checked.normalized});audit.record("message.sent",input.sender,{channel:input.channel,id:message.id});return message;},
    mute:(...args)=>moderation.mute(...args),
    history:(channel,limit)=>store.list(channel,limit),
    audit:()=>audit.list(),
    close(){stop();core.close?.();}
  });
}
