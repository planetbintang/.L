export function createIRCMessageStore(options = {}) {
  const max=Math.max(1,Math.min(10000,Number(options.maxMessages)||1000)), messages=[];
  return Object.freeze({
    append(message){if(!message?.id||!message?.channel||!message?.text)throw new TypeError("Pesan tidak valid untuk disimpan.");if(messages.some(item=>item.id===message.id))return false;messages.push(structuredClone(message));if(messages.length>max)messages.splice(0,messages.length-max);return true;},
    list(channel,limit=100){return messages.filter(item=>!channel||item.channel===channel).slice(-Math.max(1,Math.min(max,Number(limit)||100))).map(item=>structuredClone(item));},
    export(){return {schemaVersion:1,messages:messages.map(item=>structuredClone(item))};},
    import(snapshot){if(snapshot?.schemaVersion!==1||!Array.isArray(snapshot.messages))throw new Error("Snapshot pesan tidak kompatibel.");for(const item of snapshot.messages)this.append(item);return messages.length;},
    clear(){messages.length=0;},
    get size(){return messages.length;}
  });
}
