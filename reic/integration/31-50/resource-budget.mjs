export function createREICResourceBudget({limits={requests:100,bytes:1048576,concurrency:4}}={}) {
 const used={requests:0,bytes:0,concurrency:0};return Object.freeze({reserve({bytes=0,concurrency=1}={}) {
  if(!Number.isSafeInteger(bytes)||bytes<0||!Number.isSafeInteger(concurrency)||concurrency<0)throw TypeError("Reservasi resource tidak valid.");
  if(used.requests+1>limits.requests||used.bytes+bytes>limits.bytes||used.concurrency+concurrency>limits.concurrency)return {accepted:false,reason:"resource-budget-exceeded"};
  used.requests++;used.bytes+=bytes;used.concurrency+=concurrency;let released=false;return {accepted:true,release(){if(released)return false;released=true;used.requests--;used.bytes-=bytes;used.concurrency-=concurrency;return true;}};
 },snapshot:()=>Object.freeze({...used,limits:{...limits}})});
}