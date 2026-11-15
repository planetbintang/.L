import test from "node:test";
import assert from "node:assert/strict";
import {SYSTEMS_41_50,RESERVED_SYSTEMS} from "./systems.mjs";
test("registry dashboard exposes the nine defined systems",()=>{assert.deepEqual(SYSTEMS_41_50.map(s=>s.id),[41,42,43,44,45,47,48,49,50]);});
test("system 46 remains reserved and is not registered as active",()=>{assert.equal(RESERVED_SYSTEMS[0].id,46);assert.equal(SYSTEMS_41_50.some(s=>s.id===46),false);});
test("all listed systems have scope and require runtime adapters",()=>{for(const s of SYSTEMS_41_50){assert.ok(s.scope.length>10);assert.equal(s.requiresAdapter,true);}});
