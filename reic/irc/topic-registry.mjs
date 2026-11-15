export function createIRCTopicRegistry(options = {}) {
  const maxLength=Math.max(20,Math.min(500,Number(options.maxLength)||200)), topics=new Map();
  return Object.freeze({
    set(channel,topic,by) {
      const text=String(topic ?? "").trim();
      if(text.length>maxLength) throw new RangeError("Topik melebihi batas karakter.");
      const record=Object.freeze({channel:String(channel),topic:text,by:String(by),updatedAt:(options.clock??Date.now)()});
      topics.set(String(channel).toLowerCase(),record); return record;
    },
    get(channel){return topics.get(String(channel).toLowerCase())??null;},
    remove(channel){return topics.delete(String(channel).toLowerCase());},
    list(){return [...topics.values()];}
  });
}
