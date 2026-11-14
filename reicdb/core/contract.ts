/** REICDB storage contract v1.
 * Backend adapter boundary only; not a database driver.
 * Never import server secrets into a public browser bundle.
 */
export type ReicdbId = string;
export type IsoDateTime = string;

export interface ReicdbRecord {
  id: ReicdbId;
  schemaVersion: number;
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
}

export interface ReicdbScope {
  /** Principal established by trusted server middleware. */
  actorId: ReicdbId;
  /** Owner resolved server-side, never trusted from client input. */
  ownerId?: ReicdbId;
  roles: readonly string[];
}

export interface ReicdbQuery {
  limit: number;
  cursor?: string;
  filters?: Readonly<Record<string, string | number | boolean>>;
  sort?: { field: string; direction: "asc" | "desc" };
}

export interface ReicdbPage<T> { items: T[]; nextCursor?: string; }

export interface ReicdbWriteOptions {
  idempotencyKey: string;
  expectedVersion?: number;
}

export interface ReicdbAdapter {
  readonly name: string;
  readonly schemaVersion: number;
  get<T extends ReicdbRecord>(collection: string, id: ReicdbId, scope: ReicdbScope): Promise<T | null>;
  list<T extends ReicdbRecord>(collection: string, query: ReicdbQuery, scope: ReicdbScope): Promise<ReicdbPage<T>>;
  create<T extends ReicdbRecord>(collection: string, record: T, options: ReicdbWriteOptions, scope: ReicdbScope): Promise<T>;
  update<T extends ReicdbRecord>(collection: string, id: ReicdbId, patch: Partial<T>, options: ReicdbWriteOptions & { expectedVersion: number }, scope: ReicdbScope): Promise<T>;
  remove(collection: string, id: ReicdbId, options: ReicdbWriteOptions & { expectedVersion: number }, scope: ReicdbScope): Promise<void>;
  healthCheck(): Promise<{ ok: boolean; checkedAt: IsoDateTime }>;
}

export interface ReicdbAuditEvent {
  id: ReicdbId; actorId: ReicdbId; action: string;
  targetType: string; targetId: ReicdbId; occurredAt: IsoDateTime;
  requestId?: string;
  metadata?: Record<string, string | number | boolean | null>;
}
export interface ReicdbAuditWriter { append(event: ReicdbAuditEvent): Promise<void>; }

export interface ReicdbProductionCapabilities {
  transactions: boolean;
  ownerIsolation: boolean;
  compareAndSwap: boolean;
  idempotency: boolean;
  appendOnlyAudit: boolean;
  encryptedBackups: boolean;
  restoreVerification: boolean;
}
