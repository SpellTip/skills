#!/usr/bin/env node
/**
 * SpellTip · Concentric Border Radius (#235) Calculator, Token Generator & Auditor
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

function computeLevels(outer, paddings, borderWidth, minRadius) {
  const levels = [{ level: 0, role: 'outer-shell', radiusPx: outer, paddingPx: 0, borderPx: borderWidth }];
  let current = Math.max(minRadius, outer - borderWidth);
  for (let i = 0; i < paddings.length; i++) {
    const pad = paddings[i];
    const next = Math.max(minRadius, Number((current - pad).toFixed(2)));
    levels.push({
      level: i + 1,
      role: i === 0 ? 'inner-surface' : `nested-level-${i + 1}`,
      radiusPx: next,
      paddingPx: pad,
      formula: `max(${minRadius}, ${current} - ${pad}) = ${next}px`,
    });
    current = next;
  }
  return levels;
}

function scanCodebase(targetPath) {
  const exts = new Set(['.css', '.scss', '.tsx', '.jsx', '.vue', '.svelte', '.html']);
  const files = walkFiles(targetPath, exts);
  const findings = [];
  const twRadiusRe = /rounded-(?:md|lg|xl|2xl|3xl|\[\d+px\])/g;
  const twPadRe = /\bp-(?:[1-9]|1[0-2]|\[\d+px\])\b/;

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    const lines = content.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const outerMatch = line.match(/border-radius:\s*(\d+(?:\.\d+)?)px/);
      if (outerMatch && i + 1 < lines.length) {
        const block = lines.slice(i, Math.min(lines.length, i + 12)).join('\n');
        const padMatch = block.match(/padding:\s*(\d+(?:\.\d+)?)px/);
        const nestedRadii = [...block.matchAll(/border-radius:\s*(\d+(?:\.\d+)?)px/g)];
        if (padMatch && nestedRadii.length >= 2 && nestedRadii[0][1] === nestedRadii[1][1]) {
          findings.push({
            file: path.relative(process.cwd(), file),
            line: i + 1,
            issue: `Equal nested border-radius (${outerMatch[1]}px) with padding (${padMatch[1]}px)`,
            suggestion: `Set inner border-radius to max(0px, calc(${outerMatch[1]}px - ${padMatch[1]}px)) = ${Math.max(0, Number(outerMatch[1]) - Number(padMatch[1]))}px`,
          });
        }
      }
      if (twPadRe.test(line)) {
        const rMatches = line.match(twRadiusRe);
        if (rMatches && i + 2 < lines.length) {
          const nextWindow = lines.slice(i + 1, i + 4).join(' ');
          if (nextWindow.includes(rMatches[0])) {
            findings.push({
              file: path.relative(process.cwd(), file),
              line: i + 1,
              issue: `Adjacent parent/child both use ${rMatches[0]} with padding on parent`,
              suggestion: 'Step inner radius down by parent padding using R_inner = R_outer - padding',
            });
          }
        }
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
  --outer <px>        Outer shell border-radius in px (default: 24)
  --padding <px|list> Padding per nesting step, e.g. "8" or "8,6" (default: 8)
  --levels <n>        Number of nested levels when padding is a single number (default: 2)
  --border <px>       Outer border width in px (default: 1)
  --min-radius <px>   Minimum inner radius floor (default: 0)
  --scan <path>       Audit a directory or file for non-concentric nested radii
  --format <type>     css | tailwind | json (default: css)
  --json              Alias for --format json
`);
    return;
  }

  const format = flags.json ? 'json' : strFlag(flags, 'format', 'css', ['css', 'tailwind', 'json']);

  if (flags.scan) {
    const report = scanCodebase(String(flags.scan));
    if (format === 'json') {
      console.log(JSON.stringify({ spell: 'concentric-border-radius', mode: 'scan', ...report }, null, 2));
      return;
    }
    console.log(`Scanned ${report.scannedFiles} file(s). Findings: ${report.findings.length}`);
    for (const f of report.findings) {
      console.log(`- ${f.file}:${f.line} — ${f.issue}\n  Fix: ${f.suggestion}`);
    }
    return;
  }

  const outer = numFlag(flags, 'outer', 24, 2, 256);
  const borderWidth = numFlag(flags, 'border', 1, 0, 32);
  const minRadius = numFlag(flags, 'min-radius', 0, 0, 64);
  const rawPad = strFlag(flags, 'padding', '8');
  const levelCount = Math.round(numFlag(flags, 'levels', 2, 1, 6));
  const paddings = rawPad.includes(',')
    ? rawPad.split(',').map((s) => Number(s.trim())).filter((n) => Number.isFinite(n) && n >= 0)
    : Array.from({ length: levelCount }, () => Number(rawPad));

  const levels = computeLevels(outer, paddings, borderWidth, minRadius);
  const pad0 = paddings[0] ?? 8;

  const css = `:root {
  --concentric-outer: ${outer}px;
  --concentric-border: ${borderWidth}px;
  --concentric-pad: ${pad0}px;
  --concentric-inner: max(${minRadius}px, calc(var(--concentric-outer) - var(--concentric-border) - var(--concentric-pad)));
}

.concentric-shell {
  border-radius: var(--concentric-outer);
  border-width: var(--concentric-border);
  padding: var(--concentric-pad);
}

.concentric-shell > .concentric-inner {
  border-radius: var(--concentric-inner); /* = ${levels[1]?.radiusPx ?? 0}px */
}`;

  const tailwind = levels
    .map((l) => `/* Level ${l.level} (${l.role}): rounded-[${l.radiusPx}px]${l.paddingPx ? ` (after ${l.paddingPx}px pad)` : ''} */`)
    .join('\n');

  if (format === 'json') {
    console.log(JSON.stringify({ spell: 'concentric-border-radius', levels, css, tailwind }, null, 2));
    return;
  }
  if (format === 'tailwind') {
    console.log(tailwind);
    return;
  }
  console.log(`/* Concentric levels: ${levels.map((l) => `L${l.level}=${l.radiusPx}px`).join(' -> ')} */\n${css}`);
}

main();
