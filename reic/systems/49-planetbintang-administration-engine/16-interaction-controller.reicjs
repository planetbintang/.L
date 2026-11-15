/** PlanetBintang Administration Engine — Interaction Controller; pure adapter, no I/O or secret access. */
export const SYSTEM_ID=49;
export const SURFACE="service-controls";
const ACTIONS=new Set(["view","select","filter","open","close","preview","approve","reset"]);
const STATUSES=new Set(["idle","loading","ready","empty","error","blocked"]);
export function reduce49Interaction(input={}){if(!input||typeof input!=="object"||Array.isArray(input))return{ok:false,systemId:SYSTEM_ID,error:"invalid-input"};const action=typeof input.action==="string"?input.action:"view";if(!ACTIONS.has(action))return{ok:false,systemId:SYSTEM_ID,error:"unsupported-action"};return Object.freeze({ok:true,systemId:SYSTEM_ID,surface:SURFACE,action,status:STATUSES.has(input.status)?input.status:"idle",label:typeof input.label==="string"?input.label.trim().slice(0,160):""});}
