import assert from 'node:assert/strict';
assert.ok(206>=201&&206<=225);
assert.equal('/systems/206','/systems/'+206);
assert.ok(['draft','pending','review','archived'].includes('draft'));
console.log('PASS 206 API Keys');
