import { z } from "zod";
import { invokeLLM, listLLMModels, type Message } from "./_core/llm";
import {
  createConversation,
  getConversation,
  getDb,
  listActivities,
  listConversations,
  listRepositories as listStoredRepositories,
  logActivity,
  recentMessages,
  saveMessage,
  touchConversation,
  upsertRepository,
} from "./db";
import { githubStatus, listRepositories, readFile, searchCode, writeFile } from "./github";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";

const actorKeyInput = z.string().min(8).max(128);
const ids = () => crypto.randomUUID();
const textFromContent = (content: unknown) => {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) return content.map((part: any) => part?.text || "").join("\n");
  return "";
};

async function ensureDatabase() {
  const db = await getDb();
  if (!db) throw new Error("Database belum tersedia. Periksa konfigurasi database proyek.");
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  workspace: router({
    conversations: publicProcedure.input(z.object({ actorKey: actorKeyInput })).query(async ({ input }) => {
      await ensureDatabase();
      return listConversations(input.actorKey);
    }),
    conversation: publicProcedure.input(z.object({ actorKey: actorKeyInput, conversationId: z.string().uuid() })).query(async ({ input }) => {
      await ensureDatabase();
      return getConversation(input.conversationId, input.actorKey);
    }),
    activities: publicProcedure.input(z.object({ actorKey: actorKeyInput })).query(async ({ input }) => {
      await ensureDatabase();
      return listActivities(input.actorKey);
    }),
    repositories: publicProcedure.input(z.object({ actorKey: actorKeyInput })).query(async ({ input }) => {
      await ensureDatabase();
      return listStoredRepositories(input.actorKey);
    }),
  }),

  github: router({
    status: publicProcedure.query(() => githubStatus()),
    repositories: publicProcedure.input(z.object({ owner: z.string().trim().min(1).max(100).optional() })).query(({ input }) => listRepositories(input.owner)),
    read: publicProcedure.input(z.object({ repo: z.string().regex(/^[\w.-]+\/[\w.-]+$/), path: z.string().min(1), branch: z.string().default("io") })).query(({ input }) => readFile(input.repo, input.path, input.branch)),
    write: publicProcedure.input(z.object({
      actorKey: actorKeyInput,
      repo: z.string().regex(/^[\w.-]+\/[\w.-]+$/),
      path: z.string().min(1).max(500),
      content: z.string().max(1_000_000),
      message: z.string().min(3).max(180),
      branch: z.string().default("io"),
      sha: z.string().optional(),
      confirm: z.literal(true),
    })).mutation(async ({ input }) => {
      await ensureDatabase();
      try {
        const result = await writeFile(input);
        await upsertRepository({ id: ids(), actorKey: input.actorKey, fullName: input.repo, branch: result.branch, status: "connected" });
        await logActivity({ id: ids(), actorKey: input.actorKey, type: "write", title: `Updated ${input.path}`, detail: `${input.repo} · ${result.branch}`, metadata: JSON.stringify(result) });
        return result;
      } catch (error) {
        const detail = error instanceof Error ? error.message : "Unknown GitHub write error";
        await logActivity({ id: ids(), actorKey: input.actorKey, type: "write", title: `Write failed for ${input.path}`, detail: `${input.repo} · ${input.branch} · ${detail}`, status: "error" });
        throw error;
      }
    }),
  }),

  ai: router({
    sendMessage: publicProcedure.input(z.object({
      actorKey: actorKeyInput,
      conversationId: z.string().uuid().optional(),
      prompt: z.string().trim().min(1).max(20_000),
      repo: z.string().regex(/^[\w.-]+\/[\w.-]+$/).optional(),
    })).mutation(async ({ input }) => {
      await ensureDatabase();
      const conversationId = input.conversationId || ids();
      const firstLine = input.prompt.split("\n")[0].trim();
      if (!input.conversationId) {
        await createConversation({ id: conversationId, actorKey: input.actorKey, title: firstLine.slice(0, 72) || "New workspace", repoScope: input.repo });
      } else {
        await touchConversation(conversationId, input.actorKey);
      }
      const previous = await recentMessages(conversationId, 12);
      await saveMessage({ id: ids(), conversationId, role: "user", content: input.prompt });

      let sources: Awaited<ReturnType<typeof searchCode>> = [];
      let ragNote = "No live repository context was attached to this turn.";
      if (input.repo && githubStatus().configured) {
        try {
          const query = input.prompt.replace(/[^a-zA-Z0-9_\-./ ]/g, " ").split(/\s+/).filter(Boolean).slice(0, 8).join(" ") || "README";
          sources = await searchCode(query, input.repo);
          if (sources.length) ragNote = `Live GitHub RAG attached ${sources.length} source files from ${input.repo}.`;
          else ragNote = `GitHub search returned no matching files in ${input.repo}.`;
        } catch (error) {
          ragNote = `GitHub RAG unavailable for this turn: ${(error as Error).message}`;
          await logActivity({ id: ids(), actorKey: input.actorKey, type: "rag", title: "RAG search needs attention", detail: ragNote, status: "error" });
        }
      }

      const context = sources.map(source => `SOURCE ${source.repo}/${source.path}\n${source.content.slice(0, 14_000)}`).join("\n\n---\n\n");
      const system = `You are AIREBER, a production coding workspace assistant. Answer in Indonesian unless the user asks otherwise. Be concrete, concise, and honest about actions. You can analyze repository context when provided, propose file-level changes, explain code, debug, and outline exact commits. Never claim that you wrote files or pushed code unless a separate GitHub write operation actually returned a commit. Use Markdown.\n\nRAG STATUS: ${ragNote}\n${context ? `REPOSITORY CONTEXT:\n${context}` : "No repository excerpts are available; say so when it matters."}`;
      const catalog = await listLLMModels();
      const preferred = catalog.data.some(model => model.id === "gpt-6.1-sol") ? "gpt-6.1-sol" : catalog.data[0]?.id;
      const messages: Message[] = [
        { role: "system", content: system },
        ...previous.filter(message => message.role !== "system").map(message => ({ role: message.role as "user" | "assistant", content: message.content })),
        { role: "user", content: input.prompt },
      ];
      const response = await invokeLLM({ model: preferred, messages, maxTokens: 1800, reasoning: { effort: "low" } });
      const answer = textFromContent(response.choices?.[0]?.message?.content) || "AIREBER tidak menerima isi jawaban dari model.";
      const citations = sources.map(source => ({ repo: source.repo, path: source.path, url: source.url }));
      await saveMessage({ id: ids(), conversationId, role: "assistant", content: answer, citations: JSON.stringify(citations) });
      await logActivity({ id: ids(), actorKey: input.actorKey, type: "chat", title: input.repo ? `Asked about ${input.repo}` : "Asked AIREBER", detail: ragNote, metadata: JSON.stringify({ conversationId, citations: citations.length }) });
      return { conversationId, answer, citations, ragNote };
    }),
  }),
});

export type AppRouter = typeof appRouter;
