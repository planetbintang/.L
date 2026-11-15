/** REIC Permission Engine — Interaction Controller. Pure adapter; no DOM, network, filesystem, eval, or secret access. */
export const SYSTEM_ID=42;
export const SURFACE="access-request";
const ACTIONS=new Set(["view","select","filter","open","close","preview","approve","reset"]);
const STATUSES=new Set(["idle","loading","ready","empty","error","blocked"]);
export function reduce42Interaction(input={}){
 if(!input||typeof input!=="object"||Array.isArray(input))return{ok:false,systemId:SYSTEM_ID,error:"invalid-input"};
 const action=typeof input.action==="string"?input.action:"view";
 if(!ACTIONS.has(action))return{ok:false,systemId:SYSTEM_ID,error:"unsupported-action"};
 const status=STATUSES.has(input.status)?input.status:"idle";
 const label=typeof input.label==="string"?input.label.trim().slice(0,160):"";
 return Object.freeze({ok:true,systemId:SYSTEM_ID,surface:SURFACE,action,status,label});
}
