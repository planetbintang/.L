import { and, asc, desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import {
  aireberActivities,
  aireberConversations,
  aireberMessages,
  aireberRepositories,
  InsertUser,
  users,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

const IDLE_TIMEOUT_MS = 240_000;
const CONNECTION_LOST_CODES = new Set(["PROTOCOL_CONNECTION_LOST", "ECONNRESET", "EPIPE"]);

function isConnectionLost(error: unknown): boolean {
  const code = (error as { code?: unknown } | null)?.code;
  return typeof code === "string" && CONNECTION_LOST_CODES.has(code);
}

function isReadStatement(query: unknown): boolean {
  const sql = typeof query === "string" ? query : (query as { sql?: unknown } | null)?.sql;
  return typeof sql === "string" && /^\s*(select|show)\b/i.test(sql);
}

function createDb(uri: string) {
  const pool = mysql.createPool({ uri, connectionLimit: 10, maxIdle: 5, idleTimeout: IDLE_TIMEOUT_MS });
  for (const method of ["query", "execute"] as const) {
    const run = pool[method].bind(pool) as (...args: unknown[]) => Promise<unknown>;
    const runWithRetry = async (...args: unknown[]) => {
      try { return await run(...args); }
      catch (error) { if (!isReadStatement(args[0]) || !isConnectionLost(error)) throw error; return run(...args); }
    };
    Object.assign(pool, { [method]: runWithRetry });
  }
  return drizzle(pool);
}

let _db: ReturnType<typeof createDb> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try { _db = createDb(process.env.DATABASE_URL); }
    catch (error) { console.warn("[Database] Failed to connect:", error); _db = null; }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};
  for (const field of ["name", "email", "loginMethod"] as const) {
    if (user[field] !== undefined) { values[field] = user[field] ?? null; updateSet[field] = user[field] ?? null; }
  }
  if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
  if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
  values.lastSignedIn ??= new Date();
  updateSet.lastSignedIn ??= new Date();
  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

function requireDb() {
  if (!_db) throw new Error("Database is not available");
  return _db;
}

export async function createConversation(input: { id: string; actorKey: string; title: string; repoScope?: string }) {
  const db = requireDb();
  await db.insert(aireberConversations).values({ ...input, repoScope: input.repoScope || null });
  return input.id;
}

export async function touchConversation(id: string, actorKey: string, title?: string) {
  const db = requireDb();
  await db.update(aireberConversations).set({ ...(title ? { title } : {}), updatedAt: new Date() }).where(and(eq(aireberConversations.id, id), eq(aireberConversations.actorKey, actorKey)));
}

export async function saveMessage(input: { id: string; conversationId: string; role: "user" | "assistant" | "system"; content: string; citations?: string }) {
  const db = requireDb();
  await db.insert(aireberMessages).values({ ...input, citations: input.citations || null });
}

export async function listConversations(actorKey: string) {
  const db = requireDb();
  return db.select().from(aireberConversations).where(eq(aireberConversations.actorKey, actorKey)).orderBy(desc(aireberConversations.updatedAt)).limit(30);
}

export async function getConversation(conversationId: string, actorKey: string) {
  const db = requireDb();
  const conversations = await db.select().from(aireberConversations).where(and(eq(aireberConversations.id, conversationId), eq(aireberConversations.actorKey, actorKey))).limit(1);
  if (!conversations[0]) return null;
  const messages = await db.select().from(aireberMessages).where(eq(aireberMessages.conversationId, conversationId)).orderBy(asc(aireberMessages.createdAt));
  return { conversation: conversations[0], messages };
}

export async function recentMessages(conversationId: string, limit = 12) {
  const db = requireDb();
  const rows = await db.select().from(aireberMessages).where(eq(aireberMessages.conversationId, conversationId)).orderBy(desc(aireberMessages.createdAt)).limit(limit);
  return rows.reverse();
}

export async function logActivity(input: { id: string; actorKey: string; type: string; title: string; detail?: string; status?: string; metadata?: string }) {
  const db = requireDb();
  await db.insert(aireberActivities).values({ ...input, detail: input.detail || null, status: input.status || "success", metadata: input.metadata || null });
}

export async function listActivities(actorKey: string) {
  const db = requireDb();
  return db.select().from(aireberActivities).where(eq(aireberActivities.actorKey, actorKey)).orderBy(desc(aireberActivities.createdAt)).limit(40);
}

export async function upsertRepository(input: { id: string; actorKey: string; fullName: string; branch?: string; indexedFiles?: number; status?: string }) {
  const db = requireDb();
  const existing = await db.select().from(aireberRepositories).where(and(eq(aireberRepositories.actorKey, input.actorKey), eq(aireberRepositories.fullName, input.fullName))).limit(1);
  if (existing[0]) {
    await db.update(aireberRepositories).set({ branch: input.branch || "io", indexedFiles: input.indexedFiles ?? existing[0].indexedFiles, status: input.status || "connected", lastSyncedAt: new Date() }).where(eq(aireberRepositories.id, existing[0].id));
    return existing[0].id;
  }
  await db.insert(aireberRepositories).values({ id: input.id, actorKey: input.actorKey, fullName: input.fullName, branch: input.branch || "io", indexedFiles: input.indexedFiles ?? 0, status: input.status || "connected", lastSyncedAt: new Date() });
  return input.id;
}

export async function listRepositories(actorKey: string) {
  const db = requireDb();
  return db.select().from(aireberRepositories).where(eq(aireberRepositories.actorKey, actorKey)).orderBy(desc(aireberRepositories.lastSyncedAt));
}
