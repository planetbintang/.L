/** Provider-neutral REICDB contract. Server-only; never bundle adapters or secrets in browser code. */
export type ReicdbRole = "owner" | "admin" | "member" | "viewer";
export interface ReicdbActorContext {
  /** Injected by verified server auth middleware, never request JSON. */
  readonly actorId: string;
  readonly tenantId: string;
  readonly role: ReicdbRole;
  readonly scopes: readonly string[];
}
export interface ReicdbPageRequest { readonly limit: number; readonly cursor?: string; }
export interface ReicdbPage<T> { readonly items: readonly T[]; readonly nextCursor: string | null; }
export interface ReicdbRecord {
  readonly id: string; readonly tenantId: string; readonly schemaVersion: 1;
  readonly createdAt: string; readonly updatedAt: string;
}
export interface ReicdbQuery<F extends object, S extends string> {
  readonly filter: F; readonly sort?: S; readonly direction?: "asc" | "desc";
  readonly page: ReicdbPageRequest;
}
export interface ReicdbTransaction {
  get<T extends ReicdbRecord>(collection: string, id: string): Promise<T | null>;
  insert<T extends ReicdbRecord>(collection: string, record: T): Promise<T>;
  update<T extends ReicdbRecord>(collection: string, id: string, patch: Partial<T>): Promise<T>;
  delete(collection: string, id: string): Promise<void>;
}
export interface ReicdbProvider {
  readonly providerName: string;
  healthCheck(): Promise<{ readonly ok: boolean; readonly latencyMs?: number }>;
  query<T extends ReicdbRecord, F extends object, S extends string>(
    context: ReicdbActorContext, collection: string, query: ReicdbQuery<F, S>
  ): Promise<ReicdbPage<T>>;
  transaction<T>(context: ReicdbActorContext, operation: (tx: ReicdbTransaction) => Promise<T>): Promise<T>;
}
export function assertPageLimit(limit: number): number {
  if (!Number.isInteger(limit) || limit < 1 || limit > 500)
    throw new RangeError("REICDB page limit must be an integer between 1 and 500.");
  return limit;
}
export function assertTrustedContext(context: ReicdbActorContext | null | undefined): asserts context is ReicdbActorContext {
  if (!context || !context.actorId?.trim() || !context.tenantId?.trim())
    throw new Error("REICDB requires a trusted authenticated actor and tenant context.");
  if (!["owner", "admin", "member", "viewer"].includes(context.role))
    throw new Error("REICDB actor role is invalid.");
}
export function assertTenantMatch(context: ReicdbActorContext, recordTenantId: string): void {
  assertTrustedContext(context);
  if (recordTenantId !== context.tenantId) throw new Error("REICDB tenant boundary violation.");
}
