#!/usr/bin/env node
/**
 * SpellTip · Undo over Confirm (#341) confirm() Auditor & Deferred-Commit Undo Controller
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

function scanConfirmCalls(targetPath) {
  const exts = new Set(['.tsx', '.jsx', '.ts', '.js', '.vue', '.svelte']);
  const files = walkFiles(targetPath, exts);
  const findings = [];
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      if (/\b(?:window\.)?confirm\s*\(/.test(lines[i])) {
        findings.push({
          file: path.relative(process.cwd(), file),
          line: i + 1,
          snippet: lines[i].trim().slice(0, 120),
          fix: 'Replace blocking confirm() with immediate optimistic removal + timed Undo toast + deferred commit',
        });
      }
    }
  }
  return { scannedFiles: files.length, findings };
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(`Usage: node scripts/generate.mjs [options]

Options:
  --window-ms <ms>  Undo grace window before final commit (default: 5000)
  --scan <path>     Audit codebase for blocking window.confirm() calls
  --json            Output structured JSON
`);
    return;
  }

  if (flags.scan) {
    const report = scanConfirmCalls(String(flags.scan));
    if (flags.json) {
      console.log(JSON.stringify({ spell: 'undo-over-confirm', mode: 'scan', ...report }, null, 2));
      return;
    }
    console.log(`Scanned ${report.scannedFiles} file(s). Blocking confirm() calls: ${report.findings.length}`);
    for (const f of report.findings) {
      console.log(`- ${f.file}:${f.line} | ${f.snippet}\n  -> ${f.fix}`);
    }
    return;
  }

  const windowMs = Math.round(numFlag(flags, 'window-ms', 5000, 1500, 15000));
  const ts = `export interface PendingUndoEntry {
  readonly id: string;
  readonly undo: () => void;
  readonly commit: () => void | Promise<void>;
  timer: ReturnType<typeof setTimeout>;
}

export function createUndoQueue(windowMs = ${windowMs}) {
  const pending = new Map<string, PendingUndoEntry>();

  function schedule(id: string, opts: { apply: () => void; undo: () => void; commit: () => void | Promise<void> }) {
    // Commit any prior pending operation with the same id immediately
    flushOne(id);
    opts.apply();
    const timer = setTimeout(() => {
      pending.delete(id);
      void opts.commit();
    }, windowMs);
    pending.set(id, { id, undo: opts.undo, commit: opts.commit, timer });
    return () => cancel(id);
  }

  function cancel(id: string): boolean {
    const entry = pending.get(id);
    if (!entry) return false;
    clearTimeout(entry.timer);
    pending.delete(id);
    entry.undo();
    return true;
  }

  function flushOne(id: string) {
    const entry = pending.get(id);
    if (!entry) return;
    clearTimeout(entry.timer);
    pending.delete(id);
    void entry.commit();
  }

  function flushAll() {
    for (const id of Array.from(pending.keys())) flushOne(id);
  }

  return { schedule, cancel, flushAll, pendingCount: () => pending.size };
}`;

  if (flags.json) {
    console.log(JSON.stringify({ spell: 'undo-over-confirm', windowMs, ts }, null, 2));
    return;
  }
  console.log(ts);
}

main();
