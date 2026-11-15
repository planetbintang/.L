export function createIRCMessageFilter(options = {}) {
  const blocked=(options.blockedTerms??[]).map(term=>String(term).toLowerCase()).filter(Boolean);
  const maxLinks=Math.max(0,Math.min(20,Number(options.maxLinks)??3));
  return Object.freeze({
    inspect(text) {
      const value=String(text??"");
      if(!value.trim())return {allowed:false,reason:"Pesan kosong."};
      const term=blocked.find(item=>value.toLowerCase().includes(item));
      if(term)return {allowed:false,reason:"Pesan mengandung istilah terlarang."};
      const links=(value.match(/https?:\/\//gi)??[]).length;
      if(links>maxLinks)return {allowed:false,reason:"Jumlah tautan melewati batas."};
      return {allowed:true,normalized:value.trim()};
    }
  });
}
