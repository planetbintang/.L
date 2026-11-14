/**
 * REICDB provider-neutral storage contract.
 *
 * This file defines the application boundary only. It is not a database driver,
 * does not connect to a server, and must never be imported by browser bundles.
 */
export type ReicDbScalar = string | number | boolean | null;
export type ReicDbValue = ReicDbScalar | ReicDbValue[] | { [key: string]: ReicDbValue };

export interface ReicDbRecord {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReicDbFilter {
  field: string;
  operator: "eq" | "neq" | "in" | "lt" | "lte" | "gt" | "gte";
  value: ReicDbValue;
}

export interface ReicDbQuery {
  collection: string;
  filters?: ReicDbFilter[];
  orderBy?: { field: string; direction: "asc" | "desc" }[];
  limit?: number;
  cursor?: string;
}

export interface ReicDbPage<T extends ReicDbRecord> {
  items: T[];
  nextCursor: string | null;
}

export interface ReicDbTransaction {
  get<T extends ReicDbRecord>(collection: string, id: string): Promise<T | null>;
  insert<T extends ReicDbRecord>(collection: string, record: T): Promise<void>;
  replace<T extends ReicDbRecord>(collection: string, id: string, record: T): Promise<void>;
  delete(collection: string, id: string): Promise<void>;
}

export interface ReicDbProvider {
  readonly providerId: string;
  healthCheck(): Promise<{ ok: boolean; checkedAt: string }>;
  query<T extends ReicDbRecord>(query: ReicDbQuery): Promise<ReicDbPage<T>>;
  transaction<T>(work: (tx: ReicDbTransaction) => Promise<T>): Promise<T>;
}

export interface ReicDbContext {
  /** Resolved by trusted server middleware; never accept this from request body. */
  tenantId: string;
  /** Authenticated principal resolved by trusted server middleware. */
  actorId: string;
  /** Authorization scopes resolved by trusted server middleware. */
  scopes: readonly string[];
}

export function assertSafePageLimit(limit: number | undefined): number {
  const value = limit ?? 50;
  if (!Number.isInteger(value) || value < 1 || value > 500) {
    throw new RangeError("REICDB page limit must be an integer from 1 to 500.");
  }
  return value;
}

export function assertTenantContext(context: ReicDbContext): void {
  if (!context.tenantId.trim() || !context.actorId.trim()) {
    throw new Error("A trusted tenant and actor context is required.");
  }
}
