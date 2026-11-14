import { describe, expect, it } from "vitest";
import { assertSafePageLimit, assertTenantContext } from "./provider";

describe("REICDB contract guards", () => {
  it("uses a bounded default page size", () => {
    expect(assertSafePageLimit(undefined)).toBe(50);
    expect(assertSafePageLimit(500)).toBe(500);
  });

  it("rejects invalid page sizes", () => {
    for (const value of [0, -1, 501, 1.5, Number.NaN]) {
      expect(() => assertSafePageLimit(value)).toThrow(RangeError);
    }
  });

  it("requires trusted tenant and actor identifiers", () => {
    expect(() => assertTenantContext({ tenantId: "", actorId: "u1", scopes: [] })).toThrow();
    expect(() => assertTenantContext({ tenantId: "t1", actorId: " ", scopes: [] })).toThrow();
    expect(() => assertTenantContext({ tenantId: "t1", actorId: "u1", scopes: [] })).not.toThrow();
  });
});
