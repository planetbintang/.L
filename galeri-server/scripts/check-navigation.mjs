import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(new URL('../../galeri/', import.meta.url).pathname);
const pages = ['index.html', 'admin.html'];
const ignored = /^(?:#|https?:|mailto:|tel:|javascript:|data:|blob:)/i;
const resourceTags = /<(?:a|area|audio|base|embed|form|iframe|img|link|object|script|source|track|video)\\b[^>]*>/gi;
const resourceAttributes = /\\b(?:href|src|poster|action)\\s*=\\s*["']([^"'<>]+)["']/gi;
const missing = [];

for (const page of pages) {
  const file = path.join(root, page);
  const html = await readFile(file, 'utf8');
  const base = pathToFileURL(file);
  // Inspect real HTML tag attributes only. A broad href/src search also
  // mistakes JavaScript assignments such as img.src = '../other-module/...'
  // for static assets, creating false failures for valid cross-module paths.
  for (const tag of html.matchAll(resourceTags)) {
    for (const match of tag[0].matchAll(resourceAttributes)) {
      const ref = match[1].trim();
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
}
if (missing.length) {
  console.error('GALERI navigation/assets check failed:\\n' + missing.join('\\n'));
  process.exitCode = 1;
} else {
  console.log('GALERI local navigation and asset references OK');
}
