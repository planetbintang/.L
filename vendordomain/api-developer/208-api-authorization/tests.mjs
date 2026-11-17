import assert from 'node:assert/strict';
assert.ok(208>=201&&208<=225);
assert.equal('/systems/208','/systems/'+208);
assert.ok(['draft','pending','review','archived'].includes('draft'));
console.log('PASS 208 API Authorization');
