import {REIC_SYSTEMS_31_50} from "../../integration/31-50/system-registry.mjs";

const SCOPE_BY_ID=Object.freeze({
31:"Website build, page composition, responsive preview, and release readiness",
32:"Application workspace composition, feature configuration, and lifecycle",
33:"Desktop shell surfaces, window state, app launch contracts, and accessibility",
34:"Media library presentation, asset inspection, metadata, and safe distribution",
35:"Search interface, query normalization, indexed results, and provider boundaries",
36:"Gallery grids, media detail views, collections, and publication metadata",
37:"Domain workspace, DNS/SSL status views, service plans, and provider authorization",
38:"Document workspace, editor presentation, version metadata, and export workflow",
39:"Editorial queue, review states, publishing preview, and release approvals",
40:"Service catalog, request forms, status tracking, and user-facing service views"
});

export const SYSTEMS_31_40=Object.freeze(
 REIC_SYSTEMS_31_50
  .filter(system=>system.id>=31&&system.id<=40)
  .map(system=>Object.freeze({...system,scope:SCOPE_BY_ID[system.id]??"Scope belum ditetapkan"}))
);
