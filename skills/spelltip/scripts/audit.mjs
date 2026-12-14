#!/usr/bin/env node
/**
 * SpellTip · Codebase Craft Auditor CLI
 * Scans a frontend/game project for high-leverage UI, UX, architecture, and game-feel
 * polish opportunities and maps every finding directly to the matching SpellTip skill.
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

const RULES = [
  {
    spell: 'tabular-numerals',
    title: 'Tabular Numerals',
    exts: new Set(['.tsx', '.jsx', '.vue', '.svelte', '.html']),
    check(line, context) {
      if (!/(price|amount|total|timer|countdown|elapsed|latency|percent|metric|kpi|counter|clock|score|fps)/i.test(line)) return null;
      if (!/(className=|class=|<td\b|toFixed\(|toLocaleString\()/.test(line)) return null;
      if (/(tabular-nums|font-variant-numeric|["']tnum["'])/i.test(context)) return null;
      return 'Dynamic or tabular numeric UI lacks tabular-nums (causes horizontal digit jitter).';
    },
  },
  {
    spell: 'undo-over-confirm',
    title: 'Undo over Confirm',
    exts: new Set(['.tsx', '.jsx', '.ts', '.js', '.vue', '.svelte']),
    check(line) {
      if (!/\b(?:window\.)?confirm\s*\(/.test(line)) return null;
      return 'Blocking window.confirm() dialog detected; prefer optimistic removal + timed Undo toast.';
    },
  },
  {
    spell: 'touch-target-expansion',
    title: 'Touch Target Expansion',
    exts: new Set(['.tsx', '.jsx', '.vue', '.svelte', '.html']),
    check(line, context) {
      if (!/<(?:button|a)\b/i.test(line)) return null;
      if (!/\b(?:size|w|h)-(?:4|5|6|7|8)\b/.test(context)) return null;
      if (/(min-w-\[44px\]|min-h-\[44px\]|touch-target|after:-inset)/i.test(context)) return null;
      return 'Compact icon button may fall below 44x44px touch target; expand hit box via ::after.';
    },
  },
  {
    spell: 'camera-dead-zone',
    title: 'Camera Dead Zone / Framerate-Independent Damping',
    exts: new Set(['.ts', '.tsx', '.js', '.jsx', '.cs', '.gd']),
    check(line) {
      if (!/lerp\s*\([^,]+,[^,]+,\s*0\.0?[1-9]\d*f?\s*\)/i.test(line)) return null;
      return 'Framerate-dependent fixed lerp factor detected; replace with 1 - Math.exp(-lambda * dt).';
    },
  },
  {
    spell: 'glassmorphism',
    title: 'Glassmorphism Fallback',
    exts: new Set(['.css', '.scss']),
    check(line, context) {
      if (!/backdrop-filter\s*:\s*blur\(/i.test(line)) return null;
      if (/saturate\(/i.test(context)) return null;
      return 'backdrop-filter: blur() without saturate() often looks muddy; pair with saturate(150-180%) and @supports fallback.';
    },
  },
];

function main() {
  const { flags, positional } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(`Usage: node scripts/audit.mjs [path] [options]

Examples:
  node scripts/audit.mjs ./src
  node scripts/audit.mjs ./apps/web/src --json

Options:
  --limit <n>   Max findings to print (default: 40)
  --json        Output structured JSON
`);
    return;
  }

  const target = positional[0] || '.';
  const limit = Math.round(numFlag(flags, 'limit', 40, 1, 500));
  const allExts = new Set(['.tsx', '.jsx', '.ts', '.js', '.vue', '.svelte', '.html', '.css', '.scss', '.cs', '.gd']);
  const files = walkFiles(target, allExts);
  const findings = [];

  for (const file of files) {
    const ext = path.extname(file).toLowerCase();
    const activeRules = RULES.filter((r) => r.exts.has(ext));
    if (activeRules.length === 0) continue;
    const text = fs.readFileSync(file, 'utf8');
    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const ctx = lines.slice(Math.max(0, i - 2), Math.min(lines.length, i + 3)).join(' ');
      for (const rule of activeRules) {
        const message = rule.check(line, ctx);
        if (message) {
          findings.push({
            spell: rule.spell,
            title: rule.title,
            file: path.relative(process.cwd(), file),
            line: i + 1,
            message,
            skillPath: `skills/${rule.spell}/SKILL.md`,
          });
        }
      }
    }
  }

  const bySpell = {};
  for (const f of findings) bySpell[f.spell] = (bySpell[f.spell] || 0) + 1;

  if (flags.json) {
    console.log(JSON.stringify({
      scannedFiles: files.length,
      totalFindings: findings.length,
      summaryBySpell: bySpell,
      findings: findings.slice(0, limit),
    }, null, 2));
    return;
  }

  console.log(`SpellTip Craft Audit — scanned ${files.length} file(s), found ${findings.length} opportunity(ies).`);
  if (findings.length === 0) {
    console.log('No obvious static craft issues flagged.');
    return;
  }
  console.log('Summary by skill:', Object.entries(bySpell).map(([k, v]) => `${k} (${v})`).join(', '));
  console.log('');
  for (const f of findings.slice(0, limit)) {
    console.log(`- [${f.spell}] ${f.file}:${f.line} — ${f.message}`);
  }
}

main();
