export function evaluateREICQuality({artifacts=[],checks=[],requiredChecks=["syntax","integrity","authorization"]}={}) {
 const errors=[],seen=new Set();for(const item of artifacts){if(!item||typeof item.path!=="string"||!item.path||seen.has(item.path))errors.push("artifact-path-invalid-or-duplicate");else seen.add(item.path);}
 const byName=new Map(checks.map(x=>[x?.name,x]));for(const name of requiredChecks)if(byName.get(name)?.status!=="passed")errors.push("required-check-not-passed:"+name);
 if(!artifacts.length)errors.push("no-artifacts");return Object.freeze({passed:errors.length===0,errors,artifactCount:artifacts.length,checks:requiredChecks.map(name=>({name,status:byName.get(name)?.status??"missing"}))});
}