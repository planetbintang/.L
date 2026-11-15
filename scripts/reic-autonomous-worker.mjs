import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const queuePath = path.join(root, 'automation/queue/tasks.jsonl');
const stateDir = path.join(root, 'automation/state');
const checkpointPath = path.join(stateDir, 'checkpoint.json');
const reportDir = path.join(root, 'automation/reports');
const reportPath = path.join(reportDir, `session-${process.env.GITHUB_RUN_ID || 'local'}.json`);
const apiKey = process.env.AI_API_KEY;
const model = process.env.AI_MODEL;
const endpoint = (process.env.AI_API_URL || 'https://api.openai.com/v1/chat/completions').replace(/\/$/, '');
const minutes = Math.max(1, Math.min(350, Number(process.env.SESSION_MINUTES || 30)));
const deadline = Date.now() + minutes * 60_000;

if (!apiKey || !model) throw new Error('AI_API_KEY dan AI_MODEL wajib dikonfigurasi sebagai secrets/variables.');
if (!fs.existsSync(queuePath)) throw new Error('Antrean belum tersedia: automation/queue/tasks.jsonl');

fs.mkdirSync(stateDir, { recursive: true });
fs.mkdirSync(reportDir, { recursive: true });
const tasks = fs.readFileSync(queuePath, 'utf8').split(/\r?\n/).filter(Boolean).map((line, i) => {
  try { return JSON.parse(line); } catch { throw new Error(`JSON antrean tidak valid pada baris ${i + 1}`); }
});
const checkpoint = fs.existsSync(checkpointPath)
  ? JSON.parse(fs.readFileSync(checkpointPath, 'utf8'))
  : { schemaVersion: 1, completed: [], failed: [], updatedAt: null };
const completed = new Set(checkpoint.completed || []);
const report = { sessionId: process.env.GITHUB_RUN_ID || 'local', startedAt: new Date().toISOString(), requestedMinutes: minutes, completed: [], skipped: [], failed: [] };

function git(args) {
  const result = spawnSync('git', args, { cwd: root, encoding: 'utf8' });
  if (result.status !== 0) throw new Error(result.stderr || `git ${args[0]} gagal`);
  return result.stdout.trim();
}
function safeTarget(file, allowed) {
  if (typeof file !== 'string' || !allowed.includes(file)) throw new Error(`Target tidak diizinkan: ${file}`);
  if (file.startsWith('/') || file.split('/').some(p => !p || p === '.' || p === '..')) throw new Error(`Path tidak aman: ${file}`);
  if (/^\.github\/workflows\//i.test(file) || /^automation\/(state|queue|reports|requests|records)\//i.test(file) || /(^|\/)(\.env|secrets?)(\/|\.|$)/i.test(file)) throw new Error(`Area dilindungi: ${file}`);
  return path.join(root, file);
}
function parseModelJson(content) {
  const cleaned = content.trim().replace(/^\`\`\`(?:json)?\s*/i, '').replace(/\s*\`\`\`$/, '');
  return JSON.parse(cleaned);
}
async function askAI(task) {
  const response = await fetch(`${endpoint}/chat/completions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: 'You are the PlanetBintang REIC coding worker. Return only JSON: {"summary":"...","files":[{"path":"exact allowed path","content":"complete file text"}]}. Modify only explicitly allowed files. Preserve existing architecture, avoid secrets, do not invent completed requirements, keep changes minimal and testable.' },
        { role: 'user', content: JSON.stringify({ taskId: task.id, title: task.title, prompt: task.prompt, allowedFiles: task.files }) }
      ]
    })
  });
  if (!response.ok) throw new Error(`AI API ${response.status}: ${(await response.text()).slice(0, 1000)}`);
  const payload = await response.json();
  const content = payload.choices?.[0]?.message?.content;
  if (!content) throw new Error('AI tidak mengembalikan konten.');
  return parseModelJson(content);
}
function saveCheckpoint() {
  checkpoint.updatedAt = new Date().toISOString();
  fs.writeFileSync(checkpointPath, JSON.stringify(checkpoint, null, 2) + '\n');
}
for (const task of tasks) {
  if (Date.now() >= deadline) break;
  if (!task || typeof task.id !== 'string' || typeof task.prompt !== 'string' || !Array.isArray(task.files) || !task.files.length) {
    report.failed.push({ id: task?.id || null, error: 'Task harus memiliki id, prompt, dan files[] yang eksplisit.' });
    continue;
  }
  if (completed.has(task.id)) { report.skipped.push(task.id); continue; }
  try {
    const result = await askAI(task);
    if (!Array.isArray(result.files) || !result.files.length) throw new Error('Respons AI tidak berisi files[].');
    const changed = [];
    for (const file of result.files) {
      const target = safeTarget(file.path, task.files);
      if (typeof file.content !== 'string' || Buffer.byteLength(file.content, 'utf8') > 131072) throw new Error(`Konten tidak valid atau melebihi 128 KiB: ${file.path}`);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, file.content, 'utf8');
      changed.push(file.path);
    }
    for (const file of changed) {
      if (file.endsWith('.json')) JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
      if (/\.(mjs|js|cjs)$/.test(file)) {
        const check = spawnSync(process.execPath, ['--check', path.join(root, file)], { cwd: root, encoding: 'utf8' });
        if (check.status !== 0) throw new Error(`Syntax check gagal untuk ${file}: ${check.stderr}`);
      }
    }
    git(['add', '--', ...changed]);
    const stagedTask = spawnSync('git', ['diff', '--cached', '--quiet'], { cwd: root });
    if (stagedTask.status !== 0) git(['commit', '-m', `reic: ${task.id} - ${String(result.summary || task.title).slice(0, 60)}`]);
    checkpoint.completed = [...new Set([...(checkpoint.completed || []), task.id])];
    completed.add(task.id);
    checkpoint.lastTaskId = task.id;
    checkpoint.lastChangedFiles = changed;
    saveCheckpoint();
    git(['add', '--', 'automation/state/checkpoint.json']);
    git(['commit', '-m', `reic: checkpoint ${task.id}`]);
    report.completed.push({ id: task.id, summary: result.summary || task.title, files: changed });
  } catch (error) {
    const entry = { id: task.id, error: String(error.message || error) };
    report.failed.push(entry);
    checkpoint.failed = [...(checkpoint.failed || []).filter(x => x.id !== task.id), entry];
    saveCheckpoint();
  }
}
report.finishedAt = new Date().toISOString();
report.remaining = tasks.filter(t => !completed.has(t.id)).map(t => t.id);
report.status = report.remaining.length ? 'paused-with-checkpoint' : 'queue-complete';
fs.writeFileSync(reportPath, JSON.stringify(report, null, 2) + '\n');
git(['add', '--', reportPath, checkpointPath]);
const staged = spawnSync('git', ['diff', '--cached', '--quiet'], { cwd: root });
if (staged.status !== 0) git(['commit', '-m', 'reic: save session completion report']);
console.log(JSON.stringify(report, null, 2));
