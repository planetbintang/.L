import { engineLayers } from "../modules/orchestrator.reicjs";
import { validateDomain } from "../modules/validation.reicjs";
import { normalizePrice } from "../modules/convert.reicjs";
const grid=document.querySelector("#engineGrid");
if(grid){grid.innerHTML=engineLayers.map((layer,i)=>'<article class="engine-card"><b>'+String(i+1).padStart(2,"0")+' · '+layer.name.toUpperCase()+'</b><h3>'+layer.title+'</h3><p>'+layer.description+'</p><small>'+layer.boundary+'</small></article>').join("");}
window.VendorDomainREIC={validateDomain,normalizePrice,engineLayers};
