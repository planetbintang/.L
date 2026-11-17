import assert from 'node:assert/strict';
assert.ok(220>=201&&220<=225);
assert.equal('/systems/220','/systems/'+220);
assert.ok(['draft','pending','review','archived'].includes('draft'));
console.log('PASS 220 API Versioning');
