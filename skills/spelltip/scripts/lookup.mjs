#!/usr/bin/env node
/**
 * SpellTip · Multilingual Reverse-Intent Symptom Lookup CLI
 * Maps vague EN / ZH / JA UI, UX, style, architecture, or game-feel descriptions
 * to exact SpellTip skills and executable generators.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CATALOG_PATH = path.resolve(__dirname, '../references/catalog.json');

function normalize(s) {
  return String(s ?? '').normalize('NFKC').trim().toLowerCase();
}

function scoreEntry(entry, query) {
  const q = normalize(query);
  if (!q) return 1;
  const tokens = q.split(/\s+/).filter(Boolean);
  const title = normalize(entry.title);
  const id = normalize(entry.id);
  const zh = normalize(entry.zhSubtitle);
  const ja = normalize(entry.jaSubtitle);
  const tags = (entry.tags || []).map(normalize);
  const hay = normalize([
    entry.id,
    entry.no,
    entry.title,
    entry.zhSubtitle,
    entry.jaSubtitle,
    entry.chapter,
    entry.chapterLabel,
    entry.tagline,
    entry.zhTagline,
    entry.normalPrompt,
    entry.zhNormalPrompt,
    entry.capabilitySummary,
    ...(entry.tags || []),
  ].join(' '));

  let score = 0;
  if (id === q || title === q || zh === q || entry.no === q) score += 120;
  else if (id.startsWith(q) || title.startsWith(q) || (zh && zh.startsWith(q))) score += 65;
  else if (title.includes(q) || (zh && zh.includes(q)) || (ja && ja.includes(q))) score += 45;

  for (const tag of tags) {
    if (tag === q) score += 55;
    else if (tag.includes(q) || (tag.length >= 2 && q.includes(tag))) score += 26;
  }

  let matchedTokens = 0;
  for (const token of tokens) {
    if (!hay.includes(token)) continue;
    matchedTokens++;
    score += title.includes(token) || (zh && zh.includes(token)) ? 12 : 5;
  }
  if (tokens.length > 1 && matchedTokens === tokens.length) score += 18;

  // CJK bigram fuzzy matching for natural-language Chinese / Japanese queries without spaces
  const cjkRuns = q.match(/[\u3040-\u30ff\u3400-\u9fff]{2,}/g) || [];
  let bigramHits = 0;
  for (const run of cjkRuns) {
    for (let i = 0; i < run.length - 1; i++) {
      const bg = run.slice(i, i + 2);
      if (hay.includes(bg)) {
        bigramHits++;
        score += (zh && zh.includes(bg)) || tags.some((t) => t.includes(bg)) ? 9 : 4;
      }
    }
  }
  if (bigramHits >= 3) score += 10;
  return score;
}

function main() {
  const { flags, positional } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(`Usage: node scripts/lookup.mjs [query...] [options]

Examples:
  node scripts/lookup.mjs "softer iOS corners"
  node scripts/lookup.mjs "子菜单斜着滑容易关闭"
  node scripts/lookup.mjs "jump feels unfair"
  node scripts/lookup.mjs --chapter game-feel --json

Options:
  --chapter <slug>  Filter by chapter: visual | interaction | game-feel | architecture | styles
  --limit <n>       Max results to return (default: 5)
  --json            Output structured JSON
`);
    return;
  }

  const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));
  const chapter = flags.chapter ? strFlag(flags, 'chapter', '') : '';
  const limit = Math.round(numFlag(flags, 'limit', 5, 1, 100));
  const query = positional.join(' ').trim();

  const pool = chapter ? catalog.filter((item) => item.chapter === chapter) : catalog;
  const results = query
    ? pool
        .map((item) => ({ item, score: scoreEntry(item, query) }))
        .filter((r) => r.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map((r) => r.item)
    : pool.slice(0, limit);

  if (flags.json) {
    console.log(JSON.stringify({ query, chapter: chapter || null, count: results.length, results }, null, 2));
    return;
  }

  if (results.length === 0) {
    console.log(`No direct spell match for "${query}". Try broader symptom words or pass --chapter.`);
    return;
  }

  for (const r of results) {
    console.log(`[${r.id}] ${r.title}${r.zhSubtitle ? ` (${r.zhSubtitle})` : ''} — ${r.chapterLabel}`);
    console.log(`  ${r.tagline}`);
    console.log(`  Script: ${r.script} | Demo: ${r.demoUrl}`);
  }
}

main();
