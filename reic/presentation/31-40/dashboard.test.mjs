import test from "node:test";
import assert from "node:assert/strict";
import {SYSTEMS_31_40} from "./systems.mjs";

test("dashboard lists all ten systems exactly once",()=>{
 assert.equal(SYSTEMS_31_40.length,10);
 assert.deepEqual(SYSTEMS_31_40.map(x=>x.id),[31,32,33,34,35,36,37,38,39,40]);
});
test("dashboard entries have complete labels and safe scaffold status",()=>{
 for(const system of SYSTEMS_31_40){
  assert.ok(system.name.length>3);
  assert.ok(system.scope.length>10);
  assert.equal(system.status,"scaffolded");
 }
});
