import {createHash} from "node:crypto";
export function createREICAuditLedger({append=async()=>{},clock=()=>new Date().toISOString()}={}) {
 let sequence=0,previousHash="GENESIS";
 return Object.freeze({async record(event={}) {
  if(!event||typeof event!=="object"||Array.isArray(event)||typeof event.type!=="string"||!event.type.trim())throw TypeError("Audit event tidak valid.");
  const body={sequence:++sequence,at:clock(),previousHash,type:event.type,actor:event.actor??"system",requestId:event.requestId??null,details:event.details??{}};
  const hash=createHash("sha256").update(JSON.stringify(body)).digest("hex");const entry=Object.freeze({...body,hash});await append(entry);previousHash=hash;return entry;
 },state:()=>Object.freeze({sequence,head:previousHash})});
}