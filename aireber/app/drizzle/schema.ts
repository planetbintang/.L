import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const aireberConversations = mysqlTable("aireber_conversations", {
  id: varchar("id", { length: 36 }).primaryKey(),
  actorKey: varchar("actorKey", { length: 128 }).notNull(),
  title: varchar("title", { length: 180 }).notNull(),
  repoScope: varchar("repoScope", { length: 180 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const aireberMessages = mysqlTable("aireber_messages", {
  id: varchar("id", { length: 36 }).primaryKey(),
  conversationId: varchar("conversationId", { length: 36 }).notNull(),
  role: mysqlEnum("role", ["user", "assistant", "system"]).notNull(),
  content: text("content").notNull(),
  citations: text("citations"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const aireberRepositories = mysqlTable("aireber_repositories", {
  id: varchar("id", { length: 36 }).primaryKey(),
  actorKey: varchar("actorKey", { length: 128 }).notNull(),
  fullName: varchar("fullName", { length: 180 }).notNull(),
  branch: varchar("branch", { length: 120 }).default("io").notNull(),
  indexedFiles: int("indexedFiles").default(0).notNull(),
  status: varchar("status", { length: 40 }).default("connected").notNull(),
  lastSyncedAt: timestamp("lastSyncedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const aireberDocuments = mysqlTable("aireber_documents", {
  id: varchar("id", { length: 36 }).primaryKey(),
  repositoryId: varchar("repositoryId", { length: 36 }).notNull(),
  path: varchar("path", { length: 500 }).notNull(),
  sha: varchar("sha", { length: 80 }),
  content: text("content").notNull(),
  language: varchar("language", { length: 50 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const aireberActivities = mysqlTable("aireber_activities", {
  id: varchar("id", { length: 36 }).primaryKey(),
  actorKey: varchar("actorKey", { length: 128 }).notNull(),
  type: varchar("type", { length: 50 }).notNull(),
  title: varchar("title", { length: 180 }).notNull(),
  detail: text("detail"),
  status: varchar("status", { length: 30 }).default("success").notNull(),
  metadata: text("metadata"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AireberConversation = typeof aireberConversations.$inferSelect;
export type AireberMessage = typeof aireberMessages.$inferSelect;
export type AireberRepository = typeof aireberRepositories.$inferSelect;
export type AireberActivity = typeof aireberActivities.$inferSelect;
