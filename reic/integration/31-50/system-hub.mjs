import {createREICPolicyEngine} from "./policy-engine.mjs";
import {createREICAuditLedger} from "./audit-ledger.mjs";
import {createREICServiceRegistry} from "./system-registry.mjs";
import {createREICResourceBudget} from "./resource-budget.mjs";
export function createREIC3150Hub({roles={},appendAudit,limits}={}) {
 const audit=createREICAuditLedger({append:appendAudit});const policy=createREICPolicyEngine({roles});const budget=createREICResourceBudget({limits});const registry=createREICServiceRegistry({audit:event=>audit.record(event)});
 return Object.freeze({registry,policy,budget,audit,async execute({systemId,actor,role,action,scope,requestId,payload={}}={}) {
  const decision=policy.authorize({actor,role,action,scope,resource:systemId});
  await audit.record({type:"policy.decision",actor,requestId,details:{allowed:decision.allowed,action,scope,systemId,reason:decision.reason}});
  if(!decision.allowed){await audit.record({type:"hub.denied",actor,requestId,details:{systemId,action,scope}});return {status:"denied",decision};}
  const bytes=new TextEncoder().encode(JSON.stringify(payload)).length;const reservation=budget.reserve({bytes,concurrency:1});
  if(!reservation.accepted){await audit.record({type:"hub.throttled",actor,requestId,details:{reason:reservation.reason}});return {status:"throttled",reason:reservation.reason};}
  try{const result=await registry.invoke(systemId,{requestId,actor,action,scope,payload},{actor,role,decision});await audit.record({type:"hub.completed",actor,requestId,details:{systemId}});return {status:"completed",result};}
  catch(error){await audit.record({type:"hub.failed",actor,requestId,details:{systemId,message:String(error?.message??error)}});throw error;}finally{reservation.release();}
 }});
}
