/**
 * REICDB adapter contract — framework-neutral TypeScript.
 * Implementations must enforce authorization at a trusted server boundary.
 */
export type ReicId = string;
export type ReicDocument<T extends Record<string, unknown>> = {
  _id: ReicId;
  _collection: string;
  _version: number;
  ownerId?: string | null;
  createdAt: string;
  updatedAt: string;
  data: T;
  metadata?: Record<string, unknown>;
};

export type ReicFilter = {
  equals?: Record<string, string | number | boolean | null>;
  limit?: number;
  cursor?: string;
  orderBy?: { field: string; direction: "asc" | "desc" };
};

export type ReicResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: { code: "NOT_FOUND" | "CONFLICT" | "INVALID" | "FORBIDDEN" | "UNAVAILABLE"; message: string } };

export interface ReicDbAdapter {
  get<T extends Record<string, unknown>>(
    collection: string, id: ReicId, scope: { ownerId?: string; admin?: boolean }
  ): Promise<ReicResult<ReicDocument<T> | null>>;
  query<T extends Record<string, unknown>>(
    collection: string, filter: ReicFilter, scope: { ownerId?: string; admin?: boolean }
  ): Promise<ReicResult<{ items: ReicDocument<T>[]; nextCursor?: string }>>;
  insert<T extends Record<string, unknown>>(
    collection: string, data: T, scope: { ownerId?: string }
  ): Promise<ReicResult<ReicDocument<T>>>;
  update<T extends Record<string, unknown>>(
    collection: string, id: ReicId, expectedVersion: number, patch: Partial<T>,
    scope: { ownerId?: string; admin?: boolean }
  ): Promise<ReicResult<ReicDocument<T>>>;
  remove(
    collection: string, id: ReicId, expectedVersion: number,
    scope: { ownerId?: string; admin?: boolean }
  ): Promise<ReicResult<{ deleted: true }>>;
}
