#!/usr/bin/env node
/**
 * SpellTip · Touch Target Expansion (#415) Auditor & Zero-Shift Hit-Slop Generator
 */

import fs from 'node:fs';
import path from 'node:path';

const DEFAULT_IGNORE = new Set([
  'node_modules', '.git', 'dist', 'build', '.next', '.output', '.turbo', '.wrangler', 'coverage',
]);

function walkFiles(targetPath, extensions) {
  const resolved = path.resolve(targetPath);
  if (!fs.existsSync(resolved)) {
    throw new Error(`Path does not exist: ${resolved}`);
  }
  const stat = fs.statSync(resolved);
  if (stat.isFile()) return [resolved];
  const results = [];
  const stack = [resolved];
  while (stack.length > 0) {
    const dir = stack.pop();
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (DEFAULT_IGNORE.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        stack.push(full);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (!extensions || extensions.has(ext)) {
          results.push(full);
        }
      }
    }
  }
  return results.sort();
}
function parseArgs(argv) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '-h' || token === '--help') {
      flags.help = true;
      continue;
    }
    if (!token.startsWith('--')) {
      positional.push(token);
      continue;
    }
    const eq = token.indexOf('=');
    if (eq !== -1) {
      flags[token.slice(2, eq)] = token.slice(eq + 1);
      continue;
    }
    const key = token.slice(2);
    const next = argv[i + 1];
    if (next !== undefined && !next.startsWith('--')) {
      flags[key] = next;
      i++;
    } else {
      flags[key] = true;
    }
  }
  return { flags, positional };
}

function numFlag(flags, key, fallback, min = -Infinity, max = Infinity) {
  if (flags[key] === undefined || flags[key] === true) return fallback;
  const parsed = Number(flags[key]);
  if (!Number.isFinite(parsed)) {
    throw new Error(`Invalid numeric value for --${key}: ${flags[key]}`);
  }
  return Math.min(max, Math.max(min, parsed));
}

function strFlag(flags, key, fallback, allowed) {
  if (flags[key] === undefined || flags[key] === true) return fallback;
  const val = String(flags[key]).trim();
  if (allowed && !allowed.includes(val)) {
    throw new Error(`Invalid value for --${key}: "${val}". Expected one of: ${allowed.join(', ')}`);
  }
  return val;
}

function scanUndersizedTargets(targetPath) {
  const exts = new Set(['.tsx', '.jsx', '.vue', '.svelte', '.html', '.css']);
  const files = walkFiles(targetPath, exts);
  const findings = [];
  const smallTwRe = /\b(?:size|w|h)-(?:4|5|6|7|8)\b/;

  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!/<(?:button|a|input)\b/i.test(line)) continue;
      const chunk = lines.slice(i, Math.min(lines.length, i + 4)).join(' ');
      if (smallTwRe.test(chunk) && !/(min-w-\[44px\]|min-h-\[44px\]|touch-target|hit-slop|after:-inset)/i.test(chunk)) {
        findings.push({
          file: path.relative(process.cwd(), file),
          line: i + 1,
          snippet: line.trim().slice(0, 110),
          fix: 'Expand hit area to >= 44x44px via ::after pseudo-element without changing layout size',
        });
      }
    }
  }
  return { scannedFiles: files.length, findings };
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(`Usage: node scripts/audit-and-generate.mjs [options]

Options:
  --visual-size <px>   Visual icon size in px (default: 20)
  --min-target <px>    Minimum hit area in px: 44 (HIG) | 48 (Material) (default: 44)
  --scan <path>        Scan codebase for undersized interactive buttons/links
  --json               Output structured JSON
`);
    return;
  }

  if (flags.scan) {
    const report = scanUndersizedTargets(String(flags.scan));
    if (flags.json) {
      console.log(JSON.stringify({ spell: 'touch-target-expansion', mode: 'scan', ...report }, null, 2));
      return;
    }
    console.log(`Scanned ${report.scannedFiles} file(s). Undersized target candidates: ${report.findings.length}`);
    for (const f of report.findings.slice(0, 50)) {
      console.log(`- ${f.file}:${f.line} | ${f.snippet}\n  -> ${f.fix}`);
    }
    return;
  }

  const visualSize = numFlag(flags, 'visual-size', 20, 8, 44);
  const minTarget = numFlag(flags, 'min-target', 44, 24, 64);
  const slop = Math.max(0, Number(((minTarget - visualSize) / 2).toFixed(1)));

  const css = `.touch-target {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: ${visualSize}px;
  height: ${visualSize}px;
}

.touch-target::after {
  content: "";
  position: absolute;
  inset: -${slop}px; /* Expands ${visualSize}px visual icon -> ${minTarget}x${minTarget}px hit box */
  min-width: ${minTarget}px;
  min-height: ${minTarget}px;
}`;

  const rnHitSlop = { top: slop, right: slop, bottom: slop, left: slop };

  if (flags.json) {
    console.log(JSON.stringify({ spell: 'touch-target-expansion', visualSize, minTarget, slopPx: slop, rnHitSlop, css }, null, 2));
    return;
  }
  console.log(`${css}\n\n/* React Native hitSlop: ${JSON.stringify(rnHitSlop)} */`);
}

main();
