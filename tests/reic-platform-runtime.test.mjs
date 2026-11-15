import test from "node:test";
import assert from "node:assert/strict";
import {createREICMasterRuntime} from "../reic/platform/master-runtime.mjs";
import {createREICExecutionEngine} from "../reic/platform/execution.mjs";
import {createREICStatePersistence} from "../reic/platform/state-persistence.mjs";
import {createREICDependencyEngine} from "../reic/platform/dependency.mjs";
import {createREICIntegrityEngine} from "../reic/platform/integrity.mjs";

function harness(){
  const files=new Map();
  const adapter={read:async key=>files.get(key)??null,write:async(key,value)=>{files.set(key,value)}};
  const state=createREICStatePersistence(adapter);
  const tasks=[];
  let nextId=0;
  const queue={
    enqueue(input){const task={id:"task-"+(++nextId),...structuredClone(input),status:"queued",attempts:0};tasks.push(task);return structuredClone(task)},
    claimNext(){const task=tasks.find(x=>x.status==="queued");if(!task)return null;task.status="running";task.attempts++;return structuredClone(task)},
    complete(id,result){const task=tasks.find(x=>x.id===id);task.status="succeeded";task.result=result;return structuredClone(task)},
    fail(id,reason){const task=tasks.find(x=>x.id===id);task.status="failed";task.error=reason;return structuredClone(task)},
    inspect(){const counts={queued:0,running:0,succeeded:0,failed:0,cancelled:0,blocked:0};for(const task of tasks)counts[task.status]++;return {total:tasks.length,counts}},
    list(){return tasks.map(x=>structuredClone(x))}
  };
  const orchestrator={submit(plan,metadata){const submitted=plan.map(item=>{const task=queue.enqueue({type:item.type,payload:{...(item.payload??{}),planMetadata:metadata}});return {key:item.key,taskId:task.id}});return {tasks:submitted,submitted:submitted.length,status:"queued"}}};
  const sent=[];
  const irc={join:(channel,nick)=>({channel,nick}),send:message=>{sent.push(message);return message}};
  const execution=createREICExecutionEngine();
  execution.register("system.ping",async()=>({pong:true}));
  const runtime=createREICMasterRuntime({
    autonomousEngine:queue,developmentOrchestrator:orchestrator,rileIRC:irc,
    rileManager:{root:"/tmp/reic-test"},executionEngine:execution,
    statePersistence:state,dependencyEngine:createREICDependencyEngine(),
    integrityEngine:createREICIntegrityEngine()
  });
  return {runtime,queue,sent,state};
}

test("Master Runtime mendaftarkan seluruh sepuluh sistem",()=>{
  const {runtime}=harness();
  assert.equal(runtime.registry.status().length,10);
  assert.equal(runtime.health.assertReady().status,"ready");
  assert.equal(runtime.status().running,false);
});

test("worker menjalankan handler allowlist dan menyelesaikan tugas",async()=>{
  const {runtime,queue}=harness();
  queue.enqueue({type:"system.ping",payload:{}});
  runtime.start();
  const result=await runtime.runOnce();
  assert.equal(result.status,"succeeded");
  assert.deepEqual(result.result,{pong:true});
  assert.equal(runtime.status().queue.counts.succeeded,1);
  runtime.stop();
});

test("workflow diteruskan ke orchestrator dan dapat diinspeksi",()=>{
  const {runtime}=harness();
  runtime.components.workflowEngine.define("smoke-test",[{key:"ping",type:"system.ping"}]);
  const run=runtime.components.workflowEngine.start("smoke-test",{planId:"smoke-1"});
  assert.equal(run.status,"queued");
  assert.equal(run.taskIds.length,1);
});

test("RILE IRC bridge menerima notifikasi lifecycle dan dapat ditutup",()=>{
  const {runtime,sent}=harness();
  runtime.connectIRC();
  runtime.start();
  assert.ok(sent.some(message=>message.text.includes("runtime.started")));
  runtime.stop();
});
