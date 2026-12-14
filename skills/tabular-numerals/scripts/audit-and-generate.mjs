#!/usr/bin/env node
/**
 * SpellTip · Tabular Numerals (#236) Codebase Auditor & CSS Utility Generator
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

function scanForMissingTabular(targetPath) {
  const exts = new Set(['.tsx', '.jsx', '.vue', '.svelte', '.html', '.css', '.scss']);
  const files = walkFiles(targetPath, exts);
  const findings = [];
  const suspectRe = /(price|amount|total|balance|timer|countdown|elapsed|duration|latency|percent|metric|kpi|counter|clock|ticker|score|fps|ms\b)/i;
  const hasTabularRe = /(tabular-nums|font-variant-numeric\s*:\s*[^;]*tabular-nums|["']tnum["'])/i;

  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!suspectRe.test(line)) continue;
      if (!/(className=|class=|<td\b|toFixed\(|toLocaleString\(|format\(|\$\{)/.test(line)) continue;
      const context = lines.slice(Math.max(0, i - 2), Math.min(lines.length, i + 3)).join(' ');
      if (!hasTabularRe.test(context)) {
        findings.push({
          file: path.relative(process.cwd(), file),
          line: i + 1,
          snippet: line.trim().slice(0, 120),
          fix: 'Add class "tabular-nums" (or CSS "font-variant-numeric: tabular-nums;")',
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
  --scan <path>      Audit a codebase for numeric displays missing tabular-nums
  --format <type>    css | tailwind | json (default: css)
  --json             Alias for --format json
`);
    return;
  }

  const format = flags.json ? 'json' : strFlag(flags, 'format', 'css', ['css', 'tailwind', 'json']);

  if (flags.scan) {
    const report = scanForMissingTabular(String(flags.scan));
    if (format === 'json') {
      console.log(JSON.stringify({ spell: 'tabular-numerals', mode: 'scan', ...report }, null, 2));
      return;
    }
    console.log(`Scanned ${report.scannedFiles} file(s). Potential missing tabular-nums: ${report.findings.length}`);
    for (const f of report.findings.slice(0, 50)) {
      console.log(`- ${f.file}:${f.line} | ${f.snippet}\n  -> ${f.fix}`);
    }
    return;
  }

  const css = `.tabular-nums {
  font-variant-numeric: tabular-nums lining-nums;
  font-feature-settings: "tnum" 1, "lnum" 1;
}

.numeric-cell {
  font-variant-numeric: tabular-nums lining-nums;
  text-align: right;
  white-space: nowrap;
}`;

  const tailwind = `<!-- Tailwind CSS v3/v4 -->
<span class="tabular-nums font-medium">1,284.50</span>
<td class="tabular-nums text-right whitespace-nowrap">$42,910.00</td>`;

  if (format === 'json') {
    console.log(JSON.stringify({ spell: 'tabular-numerals', css, tailwind }, null, 2));
    return;
  }
  console.log(format === 'tailwind' ? tailwind : css);
}

main();
