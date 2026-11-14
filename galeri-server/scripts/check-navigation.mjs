import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(new URL('../../galeri/', import.meta.url).pathname);
const pages = ['index.html', 'admin.html'];
const ignored = /^(?:#|https?:|mailto:|tel:|javascript:|data:|blob:)/i;
const missing = [];

for (const page of pages) {
  const file = path.join(root, page);
  const html = await readFile(file, 'utf8');
  const base = pathToFileURL(file);
  const refs = [...html.matchAll(/\b(?:href|src)\s*=\s*["']([^"'<>]+)["']/gi)].map(match => match[1].trim());
  for (const ref of refs) {
    if (!ref || ignored.test(ref)) continue;
    let target;
    try { target = fileURLToPath(new URL(ref, base)); }
    catch { missing.push(page + ' -> invalid URL: ' + ref); continue; }
    try {
      const info = await stat(target);
      if (info.isDirectory()) await stat(path.join(target, 'index.html'));
    } catch {
      missing.push(page + ' -> ' + ref);
    }
  }
}
if (missing.length) {
  console.error('GALERI navigation/assets check failed:\n' + missing.join('\n'));
  process.exitCode = 1;
} else {
  console.log('GALERI local navigation and asset references OK');
}
