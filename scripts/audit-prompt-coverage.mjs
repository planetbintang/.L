#!/usr/bin/env node
/**
 * Evidence-based audit of prompt specifications already present in the repository.
 * Missing prompt IDs are reported, never invented.
 *
 * Usage: node scripts/audit-prompt-coverage.mjs [--json] [--write]
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SEARCH_ROOTS = ['bintang', 'docs', 'prompts'];
const TARGETS = [250, 1500];
const args = new Set(process.argv.slice(2));
const found = new Map();

function addRange(start, end, file) {
  if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end < start || end - start > 5000) return;
  for (let n = start; n <= end; n++) {
    if (!found.has(n)) found.set(n, new Set());
    found.get(n).add(path.relative(ROOT, file).split(path.sep).join('/'));
  }
}

function inspect(file) {
  const source = fs.readFileSync(file, 'utf8');
  const patterns = [
    /(?:PROMPT|PROMPTS)\s*#?\s*(\d+)\s*[–—-]\s*(\d+)/gi,
    /(?:PROMPT|PROMPTS)\s+(\d+)\s+SAMPAI\s+(\d+)/gi,
  ];
  for (const pattern of patterns) {
    for (const match of source.matchAll(pattern)) addRange(Number(match[1]), Number(match[2]), file);
  }
  for (const match of source.matchAll(/^\s{0,3}#{1,6}\s*PROMPT\s+(\d+)\b/gim)) {
    const n = Number(match[1]);
    addRange(n, n, file);
  }
}

function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.md$/i.test(entry.name)) inspect(full);
  }
}

function compress(numbers) {
  const ranges = [];
  for (const n of numbers) {
    const last = ranges[ranges.length - 1];
    if (last && n === last.end + 1) last.end = n;
    else ranges.push({ start: n, end: n });
  }
  return ranges;
}

for (const root of SEARCH_ROOTS) walk(path.join(ROOT, root));

const targets = TARGETS.map(target => {
  const covered = [...found.keys()].filter(n => n <= target).sort((a, b) => a - b);
  const missing = [];
  for (let n = 1; n <= target; n++) if (!found.has(n)) missing.push(n);
  return {
    target: '1-' + target,
    promptCountFound: covered.length,
    completionPercent: Number((covered.length / target * 100).toFixed(2)),
    missingCount: missing.length,
    foundRanges: compress(covered),
    missingRanges: compress(missing),
  };
});

const report = {
  generatedAt: new Date().toISOString(),
  method: 'Markdown prompt specifications only; no inferred or generated prompt IDs',
  scannedRoots: SEARCH_ROOTS.filter(root => fs.existsSync(path.join(ROOT, root))),
  sourceFiles: [...new Set([...found.values()].flatMap(set => [...set]))].sort(),
  targets,
};

if (args.has('--write')) {
  const output = path.join(ROOT, 'data', 'prompt-coverage-report.json');
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, JSON.stringify(report, null, 2) + '\n');
  process.stdout.write('Wrote data/prompt-coverage-report.json\n');
} else if (args.has('--json')) {
  process.stdout.write(JSON.stringify(report, null, 2) + '\n');
} else {
  process.stdout.write('PLANETBINTANG PROMPT COVERAGE\n');
  for (const item of targets) {
    process.stdout.write('\n' + item.target + ': ' + item.promptCountFound + '/' + item.target.split('-')[1] + ' (' + item.completionPercent + '%)\n');
    process.stdout.write('Missing prompt IDs: ' + item.missingCount + '\n');
    process.stdout.write('Missing ranges: ' + JSON.stringify(item.missingRanges) + '\n');
  }
  process.stdout.write('\nSource files: ' + report.sourceFiles.length + '\n');
}
