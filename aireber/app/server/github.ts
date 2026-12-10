import { Buffer } from "node:buffer";

const API = "https://api.github.com";
const token = () => process.env.GITHUB_TOKEN || process.env.GITHUB_PERSONAL_ACCESS_TOKEN || "";

export type GithubSource = { repo: string; path: string; url: string; content: string; sha?: string };

async function githubFetch(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/vnd.github+json");
  headers.set("X-GitHub-Api-Version", "2022-11-28");
  headers.set("User-Agent", "AIREBER-GitHub-Workspace");
  if (token()) headers.set("Authorization", `Bearer ${token()}`);
  const response = await fetch(`${API}${path}`, { ...init, headers });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload?.message || `GitHub request failed with ${response.status}`;
    const error = new Error(message) as Error & { status?: number };
    error.status = response.status;
    throw error;
  }
  return payload;
}

export function githubStatus() {
  return { configured: Boolean(token()), mode: token() ? "authenticated" : "public-read" as const };
}

export async function listRepositories(owner?: string) {
  if (token() && !owner) {
    const data = await githubFetch("/user/repos?visibility=all&affiliation=owner,collaborator,organization_member&per_page=100&sort=updated");
    return data.map((repo: any) => ({ fullName: repo.full_name, private: repo.private, defaultBranch: repo.default_branch, updatedAt: repo.updated_at }));
  }
  if (!owner) throw new Error("GitHub token diperlukan untuk memuat semua repositori akun.");
  const data = await githubFetch(`/users/${encodeURIComponent(owner)}/repos?per_page=100&sort=updated`);
  return data.map((repo: any) => ({ fullName: repo.full_name, private: repo.private, defaultBranch: repo.default_branch, updatedAt: repo.updated_at }));
}

export async function searchCode(query: string, repo?: string): Promise<GithubSource[]> {
  if (!token()) return searchPublicTree(query, repo);
  const q = repo ? `${query} repo:${repo}` : query;
  const data = await githubFetch(`/search/code?q=${encodeURIComponent(q)}&per_page=8`);
  const results: GithubSource[] = [];
  for (const item of data.items ?? []) {
    try {
      const file = await readFile(item.repository.full_name, item.path, item.repository.default_branch || "main");
      results.push(file);
    } catch {
      // Keep search resilient when an individual file disappears between search and read.
    }
  }
  return results;
}

async function searchPublicTree(query: string, repo?: string): Promise<GithubSource[]> {
  if (!repo) return [];
  const repository = await githubFetch(`/repos/${repo}`);
  const branch = repository.default_branch || "main";
  const tree = await githubFetch(`/repos/${repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`);
  const terms = query.toLowerCase().split(/[^a-z0-9_.-]+/).filter(term => term.length > 1).slice(0, 8);
  const isTextFile = (path: string) => /\.(c|cc|cpp|css|go|h|html|java|js|json|jsx|md|mjs|py|rb|rs|sh|sql|toml|ts|tsx|tsx|vue|yaml|yml)$/i.test(path);
  const candidates = (tree.tree || [])
    .filter((item: any) => item.type === "blob" && typeof item.path === "string" && isTextFile(item.path))
    .map((item: any) => {
      const haystack = item.path.toLowerCase();
      const score = terms.reduce((total, term) => total + (haystack.includes(term) ? 2 : 0), 0) + (haystack.includes("readme") ? 1 : 0);
      return { path: item.path, score };
    })
    .sort((a: any, b: any) => b.score - a.score || a.path.localeCompare(b.path))
    .slice(0, 8);
  const results: GithubSource[] = [];
  for (const candidate of candidates) {
    try {
      results.push(await readFile(repo, candidate.path, branch));
    } catch {
      // Keep public tree search resilient when a file changes during indexing.
    }
  }
  return results;
}

export async function readFile(repo: string, path: string, branch = "io"): Promise<GithubSource> {
  const encodedPath = path.split("/").map(encodeURIComponent).join("/");
  const data = await githubFetch(`/repos/${repo}/contents/${encodedPath}?ref=${encodeURIComponent(branch)}`);
  if (Array.isArray(data) || data.type !== "file") throw new Error(`${path} bukan file yang bisa dibaca.`);
  const content = Buffer.from(data.content || "", "base64").toString("utf8");
  return { repo, path, url: data.html_url, content, sha: data.sha };
}

async function ensureBranch(repo: string, branch: string) {
  try {
    await githubFetch(`/repos/${repo}/git/ref/heads/${encodeURIComponent(branch)}`);
  } catch (error) {
    if ((error as any)?.status !== 404) throw error;
    const base = await githubFetch(`/repos/${repo}`);
    const baseRef = await githubFetch(`/repos/${repo}/git/ref/heads/${encodeURIComponent(base.default_branch)}`);
    await githubFetch(`/repos/${repo}/git/refs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ref: `refs/heads/${branch}`, sha: baseRef.object.sha }),
    });
  }
}

export async function writeFile({ repo, path, content, message, branch = "io", sha }: { repo: string; path: string; content: string; message: string; branch?: string; sha?: string }) {
  if (!token()) throw new Error("GITHUB_TOKEN belum dikonfigurasi; operasi tulis dinonaktifkan sampai token tersedia.");
  await ensureBranch(repo, branch);
  let currentSha = sha;
  if (!currentSha) {
    try { currentSha = (await readFile(repo, path, branch)).sha; } catch (error) {
      if ((error as any)?.status !== 404) throw error;
    }
  }
  const encodedPath = path.split("/").map(encodeURIComponent).join("/");
  const data = await githubFetch(`/repos/${repo}/contents/${encodedPath}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, content: Buffer.from(content, "utf8").toString("base64"), branch, ...(currentSha ? { sha: currentSha } : {}) }),
  });
  return { commitSha: data.commit?.sha, commitUrl: data.commit?.html_url, path, branch, repo };
}
