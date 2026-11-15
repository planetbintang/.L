export function createREICDeploymentGate({policy,audit,quality,effect}={}) {
 if(!policy?.authorize||!audit?.record||typeof quality!=="function"||typeof effect!=="function")throw TypeError("Dependensi deployment gate wajib.");
 return Object.freeze({async promote(request={}) {
  const decision=policy.authorize({actor:request.actor,role:request.role,action:"deployment:promote",scope:request.scope,resource:request.releaseId});const report=quality(request);
  if(!decision.allowed||!report?.passed||request.approval?.approved!==true||typeof request.approval?.approvedBy!=="string"){
   await audit.record({type:"deployment.rejected",actor:request.actor,requestId:request.requestId,details:{decision:decision.reason,qualityPassed:Boolean(report?.passed),approval:Boolean(request.approval?.approved)}});return {status:"rejected",decision,quality:report};
  }
  await audit.record({type:"deployment.started",actor:request.actor,requestId:request.requestId,details:{releaseId:request.releaseId,approvedBy:request.approval.approvedBy}});
  const result=await effect(Object.freeze({releaseId:request.releaseId,scope:request.scope,checkpointRequired:true,rollbackRequired:true}));
  await audit.record({type:"deployment.completed",actor:request.actor,requestId:request.requestId,details:{releaseId:request.releaseId}});return {status:"completed",result,quality:report};
 }});
}