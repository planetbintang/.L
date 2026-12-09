import { trpc } from "@/lib/trpc";
import {
  Activity,
  ArrowUp,
  BookOpen,
  Check,
  ChevronDown,
  Code2,
  Command,
  FileCode2,
  FolderGit2,
  Github,
  History,
  LayoutDashboard,
  LockKeyhole,
  Menu,
  MessageSquare,
  MoreHorizontal,
  PanelRight,
  Plus,
  Search,
  Send,
  Settings2,
  Sparkles,
  TerminalSquare,
  X,
  Zap,
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { Streamdown } from "streamdown";

type View = "workspace" | "rag" | "activity" | "settings";
type ChatMessage = { role: "user" | "assistant"; content: string; citations?: { repo: string; path: string; url: string }[] };

const starterPrompts = [
  { icon: Code2, label: "Review a repository", prompt: "Review the architecture and identify the highest-impact improvements." },
  { icon: TerminalSquare, label: "Fix a bug", prompt: "Help me debug the most likely issue and propose the smallest safe patch." },
  { icon: FileCode2, label: "Create a feature", prompt: "Plan and implement a production-ready feature with the right files and tests." },
];

function getActorKey() {
  if (typeof window === "undefined") return "visitor-server-placeholder";
  const key = window.localStorage.getItem("aireber-actor-key");
  if (key) return key;
  const next = `visitor-${crypto.randomUUID()}`;
  window.localStorage.setItem("aireber-actor-key", next);
  return next;
}

function formatTime(value: Date | string | null | undefined) {
  if (!value) return "—";
  const date = new Date(value);
  return new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(Math.round((date.getTime() - Date.now()) / 60000), "minute");
}

function Logo() {
  return (
    <div className="brand-lockup">
      <div className="brand-mark"><span>A</span><i /></div>
      <div><strong>AIREBER</strong><small>GitHub AI workspace</small></div>
    </div>
  );
}

export default function Home() {
  const [actorKey] = useState(getActorKey);
  const [view, setView] = useState<View>("workspace");
  const [input, setInput] = useState("");
  const [activeRepo, setActiveRepo] = useState("");
  const [repoInput, setRepoInput] = useState("");
  const [writePath, setWritePath] = useState("");
  const [writeContent, setWriteContent] = useState("");
  const [writeMessage, setWriteMessage] = useState("Update via AIREBER");
  const [writeConfirmed, setWriteConfirmed] = useState(false);
  const [conversationId, setConversationId] = useState<string>();
  const [mobileNav, setMobileNav] = useState(false);
  const [showContext, setShowContext] = useState(() => typeof window === "undefined" || window.innerWidth > 760);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const status = trpc.github.status.useQuery();
  const conversations = trpc.workspace.conversations.useQuery({ actorKey });
  const storedRepos = trpc.workspace.repositories.useQuery({ actorKey });
  const activities = trpc.workspace.activities.useQuery({ actorKey });
  const conversation = trpc.workspace.conversation.useQuery(
    { actorKey, conversationId: conversationId || "00000000-0000-0000-0000-000000000000" },
    { enabled: Boolean(conversationId) },
  );
  const utils = trpc.useUtils();
  const sendMessage = trpc.ai.sendMessage.useMutation({
    onSuccess: result => {
      setConversationId(result.conversationId);
      setMessages(current => [...current, { role: "assistant", content: result.answer, citations: result.citations }]);
      void utils.workspace.conversations.invalidate();
      void utils.workspace.activities.invalidate();
      void utils.workspace.repositories.invalidate();
    },
    onError: error => setMessages(current => [...current, { role: "assistant", content: `**AIREBER mengalami kendala**\n\n${error.message}\n\nPeriksa konfigurasi database atau koneksi LLM, lalu coba lagi.` }]),
  });
  const writeGithubFile = trpc.github.write.useMutation({
    onSuccess: result => {
      setWriteContent("");
      setWriteConfirmed(false);
      void utils.workspace.activities.invalidate();
      void utils.workspace.repositories.invalidate();
      window.alert(`Committed ${result.path} to ${result.branch}.`);
    },
  });

  useEffect(() => {
    const loaded = conversation.data;
    if (!loaded) return;
    setMessages(loaded.messages.filter(message => message.role !== "system").map(message => ({
      role: message.role as "user" | "assistant",
      content: message.content,
      citations: message.citations ? JSON.parse(message.citations) : undefined,
    })));
  }, [conversation.data]);

  const selectedConversation = useMemo(() => conversations.data?.find(item => item.id === conversationId), [conversations.data, conversationId]);

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    const prompt = input.trim();
    if (!prompt || sendMessage.isPending) return;
    setMessages(current => [...current, { role: "user", content: prompt }]);
    setInput("");
    setView("workspace");
    sendMessage.mutate({ actorKey, conversationId, prompt, repo: activeRepo || undefined });
  };

  const newChat = () => {
    setConversationId(undefined);
    setMessages([]);
    setInput("");
    setView("workspace");
    setMobileNav(false);
  };

  const chooseRepo = (repo: string) => {
    setActiveRepo(repo);
    setRepoInput(repo);
    setView("workspace");
  };

  const nav = [
    { id: "workspace" as View, label: "Workspace", icon: LayoutDashboard },
    { id: "rag" as View, label: "GitHub RAG", icon: FolderGit2 },
    { id: "activity" as View, label: "Activity", icon: History },
    { id: "settings" as View, label: "Settings", icon: Settings2 },
  ];

  return (
    <div className="aireber-shell">
      <aside className={`app-sidebar ${mobileNav ? "is-open" : ""}`}>
        <div className="sidebar-top">
          <Logo />
          <button className="icon-button sidebar-close" onClick={() => setMobileNav(false)} aria-label="Close navigation"><X size={17} /></button>
        </div>
        <button className="new-chat-button" onClick={newChat}><Plus size={16} /> New chat <span>⌘ K</span></button>
        <nav className="main-nav" aria-label="Main navigation">
          <p className="eyebrow">Workspace</p>
          {nav.map(item => (
            <button key={item.id} className={`nav-item ${view === item.id ? "active" : ""}`} onClick={() => { setView(item.id); setMobileNav(false); }}>
              <item.icon size={16} /><span>{item.label}</span>{item.id === "rag" && <b className="nav-dot" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-divider" />
        <div className="conversation-heading"><p className="eyebrow">Recent chats</p><button className="icon-button"><MoreHorizontal size={16} /></button></div>
        <div className="conversation-list">
          {conversations.data?.slice(0, 8).map(item => (
            <button key={item.id} className={`conversation-item ${conversationId === item.id ? "active" : ""}`} onClick={() => { setConversationId(item.id); setView("workspace"); setMobileNav(false); }}>
              <MessageSquare size={14} /><span>{item.title}</span>
            </button>
          ))}
          {!conversations.data?.length && <p className="empty-sidebar">Your future conversations<br />will live here.</p>}
        </div>
        <div className="sidebar-spacer" />
        <div className="sidebar-status"><span className="status-pulse" /><div><strong>{status.data?.configured ? "GitHub connected" : "GitHub not connected"}</strong><small>{status.data?.configured ? "RAG is ready" : "Public read mode"}</small></div><ChevronDown size={14} /></div>
        <div className="profile-row"><div className="avatar">LR</div><div><strong>log reg</strong><small>Workspace owner</small></div><MoreHorizontal size={16} /></div>
      </aside>

      <main className="main-stage">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open navigation"><Menu size={18} /></button>
          <div className="breadcrumb"><span>AIREBER</span><span className="crumb-slash">/</span><strong>{view === "workspace" ? selectedConversation?.title || "New workspace" : nav.find(item => item.id === view)?.label}</strong></div>
          <div className="topbar-actions"><div className="live-pill"><span /> Live system</div><button className="icon-button"><Search size={17} /></button><button className="icon-button"><Command size={17} /></button></div>
        </header>

        {view === "workspace" && (
          <div className={`workspace-layout ${showContext ? "with-context" : "full-width"}`}>
            <section className="chat-column">
              <div className={`chat-scroll ${messages.length ? "has-messages" : ""}`}>
                {!messages.length ? (
                  <div className="welcome-state">
                    <div className="welcome-kicker"><Sparkles size={14} /> Context-aware coding assistant</div>
                    <h1>Build with context.</h1>
                    <p>Ask AIREBER to understand your codebase, trace decisions, and ship safer changes through GitHub.</p>
                    <div className="starter-grid">
                      {starterPrompts.map(item => <button key={item.label} className="starter-card" onClick={() => setInput(item.prompt)}><item.icon size={18} /><span>{item.label}</span><ArrowUp size={14} /></button>)}
                    </div>
                  </div>
                ) : (
                  <div className="message-stack">
                    {messages.map((message, index) => <article key={`${message.role}-${index}`} className={`message ${message.role}`}>
                      <div className={`message-avatar ${message.role}`}>{message.role === "assistant" ? <span>A</span> : "LR"}</div>
                      <div className="message-body"><div className="message-meta"><strong>{message.role === "assistant" ? "AIREBER" : "You"}</strong><span>{message.role === "assistant" ? "AI coding partner" : "Just now"}</span></div>{message.role === "assistant" ? <Streamdown>{message.content}</Streamdown> : <p>{message.content}</p>}{message.citations?.length ? <div className="citation-row">{message.citations.map(citation => <a key={`${citation.repo}-${citation.path}`} href={citation.url} target="_blank" rel="noreferrer"><FileCode2 size={12} /> {citation.repo}/{citation.path}</a>)}</div> : null}</div>
                    </article>)}
                    {sendMessage.isPending && <article className="message assistant"><div className="message-avatar assistant"><span>A</span></div><div className="message-body"><div className="message-meta"><strong>AIREBER</strong><span>Reading context</span></div><div className="thinking"><i /><i /><i /> <span>Working through your request…</span></div></div></article>}
                  </div>
                )}
              </div>
              <form className="composer-wrap" onSubmit={submit}>
                {activeRepo && <div className="composer-context"><FolderGit2 size={13} /> {activeRepo}<button type="button" onClick={() => setActiveRepo("")}><X size={12} /></button></div>}
                <div className="composer"><textarea value={input} onChange={event => setInput(event.target.value)} onKeyDown={event => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); submit(); } }} placeholder="Ask AIREBER to inspect or change your code…" rows={1} /><div className="composer-footer"><div className="composer-tools"><button type="button" className="tool-button"><Plus size={16} /> Attach</button><button type="button" className="tool-button"><LockKeyhole size={14} /> Safe mode</button></div><div className="composer-submit"><span>↵</span><button type="submit" disabled={!input.trim() || sendMessage.isPending} aria-label="Send prompt"><Send size={16} /></button></div></div></div>
                <p className="composer-note">AIREBER can make mistakes. Review changes before committing to GitHub.</p>
              </form>
            </section>

            {showContext && <aside className="context-rail"><div className="rail-heading"><div><p className="eyebrow">Context</p><h2>Workspace context</h2></div><button className="icon-button" onClick={() => setShowContext(false)}><PanelRight size={16} /></button></div><div className="context-card rag-card"><div className="card-title"><div className="card-icon cobalt"><Zap size={16} /></div><div><strong>GitHub RAG</strong><span>{status.data?.configured ? "Connected & indexing" : "Ready to connect"}</span></div><span className={`mini-status ${status.data?.configured ? "green" : "amber"}`} /></div><div className="rag-progress"><span style={{ width: status.data?.configured ? "76%" : "18%" }} /></div><div className="rag-meta"><span>{status.data?.configured ? "Live repository search" : "Public read mode"}</span><strong>{status.data?.configured ? "Active" : "Setup"}</strong></div><button className="text-action" onClick={() => setView("rag")}>Manage sources <ArrowUp size={13} /></button></div><div className="rail-section"><div className="section-label"><span>Selected repository</span><button className="icon-button"><MoreHorizontal size={15} /></button></div>{activeRepo ? <button className="repo-card selected" onClick={() => setView("rag")}><div className="repo-icon"><Github size={16} /></div><div><strong>{activeRepo}</strong><span>branch / io</span></div><Check size={15} /></button> : <button className="repo-card empty" onClick={() => setView("rag")}><div className="repo-icon"><Plus size={16} /></div><div><strong>Choose a repository</strong><span>Scope your next prompt</span></div></button>}{storedRepos.data?.slice(0, 3).filter(repo => repo.fullName !== activeRepo).map(repo => <button key={repo.id} className="repo-card" onClick={() => chooseRepo(repo.fullName)}><div className="repo-icon"><Github size={15} /></div><div><strong>{repo.fullName}</strong><span>{repo.indexedFiles} indexed files</span></div><ChevronDown size={14} /></button>)}</div><div className="rail-section activity-preview"><div className="section-label"><span>Latest activity</span><button className="text-action" onClick={() => setView("activity")}>View all</button></div>{activities.data?.slice(0, 3).map(activity => <div className="activity-row" key={activity.id}><div className={`activity-icon ${activity.type}`}><Activity size={13} /></div><div><strong>{activity.title}</strong><span>{formatTime(activity.createdAt)}</span></div></div>)}{!activities.data?.length && <p className="rail-muted">Your chat and code actions will appear here.</p>}</div></aside>}
            {!showContext && <button className="show-context-button" onClick={() => setShowContext(true)}><PanelRight size={16} /> Context</button>}
          </div>
        )}

        {view === "rag" && <section className="page-section"><div className="page-intro"><div className="welcome-kicker"><FolderGit2 size={14} /> Knowledge layer</div><h1>GitHub RAG sources.</h1><p>Connect a repository scope so AIREBER can search live code, cite the files it used, and write changes back to branch <code>io</code>.</p></div><div className="settings-grid"><div className="settings-panel wide"><div className="panel-heading"><div><p className="eyebrow">Repository scope</p><h2>Connect a repository</h2></div><div className={`connection-badge ${status.data?.configured ? "connected" : "pending"}`}><span /> {status.data?.configured ? "Token connected" : "Token not configured"}</div></div><div className="repo-connect-row"><input value={repoInput} onChange={event => setRepoInput(event.target.value)} placeholder="owner/repository" /><button onClick={() => repoInput.trim() && chooseRepo(repoInput.trim())}><FolderGit2 size={15} /> Use repository</button></div><p className="panel-note">{status.data?.configured ? "Authenticated mode enables code search, private repositories, and write operations." : "Set GITHUB_TOKEN in the server environment for private repos, code search, and write operations. Public file reads remain available."}</p></div><div className="settings-panel"><div className="panel-icon cobalt"><BookOpen size={17} /></div><h3>How RAG works</h3><p>Prompt → GitHub code search → file excerpts → cited LLM answer → optional audited commit.</p><div className="metric-line"><span>Index strategy</span><strong>Hybrid search</strong></div><div className="metric-line"><span>Write branch</span><strong>io</strong></div></div></div><div className="settings-panel write-panel"><div className="panel-heading"><div><p className="eyebrow">Code operations</p><h2>Write to branch io</h2></div><div className={`connection-badge ${status.data?.configured ? "connected" : "pending"}`}><span /> {status.data?.configured ? "Ready" : "Needs token"}</div></div><p className="panel-note">Create a folder implicitly by using a nested path, or update an existing file. AIREBER will commit the exact content to GitHub after explicit confirmation.</p><div className="write-grid"><input value={activeRepo} onChange={event => setActiveRepo(event.target.value)} placeholder="owner/repository" /><input value={writePath} onChange={event => setWritePath(event.target.value)} placeholder="src/features/new-file.ts" /><input value={writeMessage} onChange={event => setWriteMessage(event.target.value)} placeholder="Commit message" /></div><textarea className="write-editor" value={writeContent} onChange={event => setWriteContent(event.target.value)} placeholder="Paste the complete file content to create or update…" rows={8} /><label className="confirm-row"><input type="checkbox" checked={writeConfirmed} onChange={event => setWriteConfirmed(event.target.checked)} /><span>I reviewed this content and confirm the commit on branch <code>io</code>.</span></label><button className="commit-button" disabled={!status.data?.configured || !activeRepo || !writePath || !writeContent || !writeConfirmed || writeGithubFile.isPending} onClick={() => writeGithubFile.mutate({ actorKey, repo: activeRepo, path: writePath, content: writeContent, message: writeMessage, branch: "io", confirm: true })}><Code2 size={15} /> {writeGithubFile.isPending ? "Committing…" : "Commit file to io"}</button></div><div className="repo-table"><div className="table-header"><span>Linked repository</span><span>Branch</span><span>Indexed files</span><span>Status</span></div>{storedRepos.data?.map(repo => <div className="table-row" key={repo.id}><strong><Github size={15} /> {repo.fullName}</strong><code>{repo.branch}</code><span>{repo.indexedFiles}</span><span className="table-status"><i /> {repo.status}</span></div>)}{!storedRepos.data?.length && <div className="table-empty">No repository has been scoped yet. Choose one above to make it available to the next chat.</div>}</div></section>}
        {view === "activity" && <section className="page-section"><div className="page-intro"><div className="welcome-kicker"><History size={14} /> Permanent audit trail</div><h1>Activity, in context.</h1><p>Every prompt, source lookup, and code operation is retained with status and metadata so the workspace stays traceable.</p></div><div className="activity-timeline">{activities.data?.map(activity => <div className="timeline-item" key={activity.id}><div className={`timeline-dot ${activity.status}`}><Activity size={13} /></div><div className="timeline-content"><div className="timeline-top"><strong>{activity.title}</strong><span>{formatTime(activity.createdAt)}</span></div><p>{activity.detail || "Action recorded by AIREBER."}</p><span className="activity-tag">{activity.type}</span></div></div>)}{!activities.data?.length && <div className="empty-state"><Activity size={22} /><strong>No activity yet</strong><span>Your first prompt will create the audit trail.</span></div>}</div></section>}
        {view === "settings" && <section className="page-section"><div className="page-intro"><div className="welcome-kicker"><Settings2 size={14} /> Workspace controls</div><h1>Make the system yours.</h1><p>Core runtime choices for your AIREBER workspace.</p></div><div className="settings-grid"><div className="settings-panel"><div className="panel-icon cobalt"><Github size={17} /></div><h3>GitHub access</h3><div className="setting-row"><span>Connection</span><strong>{status.data?.configured ? "Authenticated" : "Public read mode"}</strong></div><div className="setting-row"><span>Default branch</span><code>io</code></div><p className="panel-note">Write actions require an environment-scoped GITHUB_TOKEN and explicit confirmation from the calling workflow.</p></div><div className="settings-panel"><div className="panel-icon mint"><LockKeyhole size={17} /></div><h3>Persistence</h3><div className="setting-row"><span>Chat history</span><strong className="good"><Check size={14} /> Database</strong></div><div className="setting-row"><span>Activity history</span><strong className="good"><Check size={14} /> Permanent</strong></div><p className="panel-note">This workspace uses a stable browser actor key and can associate activity with a signed-in Manus user when available.</p></div></div></section>}
      </main>
    </div>
  );
}
