export const VERSION = "1.0.0";
const KEY = /^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,119}$/;
export function normalizeQuery(value = "") {
  return String(value).normalize("NFKC").trim().slice(0, 160);
}
export function requireTenant(context) {
  if (!context || typeof context.tenantId !== "string" || !KEY.test(context.tenantId)) {
    throw new Error("Verified tenant context required");
  }
  return context.tenantId;
}
export function validateRecord(input, fields = []) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new TypeError("Record must be an object");
  const result = {};
  for (const field of fields) {
    if (!Object.hasOwn(input, field)) continue;
    const value = input[field];
    if (typeof value === "string") result[field] = value.trim().slice(0, 2000);
    else if (typeof value === "number" && Number.isFinite(value)) result[field] = value;
    else if (typeof value === "boolean" || value === null) result[field] = value;
    else throw new TypeError("Unsupported field value: " + field);
  }
  return result;
}
export function createFeatureController(feature, adapters = {}) {
  if (!feature || !/^\d{3}$/.test(String(feature.code))) throw new TypeError("Invalid feature descriptor");
  const descriptor = Object.freeze({
    code: String(feature.code), slug: String(feature.slug),
    name: String(feature.name), module: String(feature.module || "VendorDomain")
  });
  return Object.freeze({
    descriptor,
    search(query, rows = []) {
      const q = normalizeQuery(query).toLocaleLowerCase();
      return q ? rows.filter(row => JSON.stringify(row).toLocaleLowerCase().includes(q)) : rows;
    },
    validate(input, fields) { return validateRecord(input, fields); },
    async execute(action, payload, context) {
      const tenantId = requireTenant(context);
      if (!KEY.test(String(action || ""))) throw new Error("Invalid action");
      const handler = adapters[action];
      if (typeof handler !== "function") return {
        status: "provider-required", feature: descriptor.code, action, tenantId,
        message: "A server-side provider adapter and authorization are required."
      };
      return handler({ tenantId, feature: descriptor, payload });
    }
  });
}
