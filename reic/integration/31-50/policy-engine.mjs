const ACTION=/^[a-z][a-z0-9:._-]{1,95}$/;
export function createREICPolicyEngine({roles={},audit=()=>{}}={}) {
 const grants=new Map(Object.entries(roles).map(([r,a])=>[r,new Set(a)]));
 return Object.freeze({authorize({actor,role,action,scope,resource}={}) {
  const valid=typeof actor==="string"&&!!actor.trim()&&typeof role==="string"&&typeof action==="string"&&ACTION.test(action)&&typeof scope==="string"&&!!scope.trim();
  const allowed=Boolean(valid&&grants.get(role)?.has(action));
  const decision=Object.freeze({allowed,actor:actor||"anonymous",role:role||"unknown",action:action||"invalid",scope:scope||"",resource:resource??null,reason:allowed?"granted":"deny-by-default",at:new Date().toISOString()});
  audit({type:"policy.decision",...decision});return decision;
 },addRole(role,actions){if(typeof role!=="string"||!Array.isArray(actions)||actions.some(x=>typeof x!=="string"||!ACTION.test(x)))throw TypeError("Role/capability tidak valid.");grants.set(role,new Set(actions));}});
}