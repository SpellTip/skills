#!/usr/bin/env node
/**
 * SpellTip · Unidirectional Data Flow (#702) Bidirectional-Effect Auditor & Reducer Scaffold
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

function scanBidirectionalEffects(targetPath) {
  const exts = new Set(['.tsx', '.jsx', '.ts', '.js']);
  const files = walkFiles(targetPath, exts);
  const findings = [];
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      if (!/useEffect\s*\(/.test(lines[i])) continue;
      const block = lines.slice(i, Math.min(lines.length, i + 12)).join('\n');
      const hasSetState = /\bset[A-Z][A-Za-z0-9_]*\s*\(/.test(block);
      const hasExternalIO = /(fetch\(|addEventListener|subscribe|setTimeout|setInterval|requestAnimationFrame|WebSocket|localStorage|document\.)/.test(block);
      if (hasSetState && !hasExternalIO) {
        findings.push({
          file: path.relative(process.cwd(), file),
          line: i + 1,
          issue: 'useEffect appears to mirror state via setState without external I/O',
          suggestion: 'Derive value inline during render or consolidate into a single useReducer action',
        });
      }
    }
  }
  return { scannedFiles: files.length, findings };
}

function buildScaffold(entity, framework) {
  const safe = entity.replace(/[^A-Za-z0-9]/g, '') || 'Store';
  const base = `export interface ${safe}State {
  readonly items: readonly { id: string; label: string; active: boolean }[];
  readonly filter: 'all' | 'active';
  readonly revision: number;
}

export type ${safe}Action =
  | { type: 'ADD_ITEM'; id: string; label: string }
  | { type: 'TOGGLE_ITEM'; id: string }
  | { type: 'SET_FILTER'; filter: 'all' | 'active' }
  | { type: 'RESET' };

export const INITIAL_${safe.toUpperCase()}_STATE: ${safe}State = {
  items: [],
  filter: 'all',
  revision: 0,
};

export function ${safe.toLowerCase()}Reducer(state: ${safe}State, action: ${safe}Action): ${safe}State {
  switch (action.type) {
    case 'ADD_ITEM':
      return {
        ...state,
        revision: state.revision + 1,
        items: [...state.items, { id: action.id, label: action.label, active: true }],
      };
    case 'TOGGLE_ITEM':
      return {
        ...state,
        revision: state.revision + 1,
        items: state.items.map((it) => (it.id === action.id ? { ...it, active: !it.active } : it)),
      };
    case 'SET_FILTER':
      return state.filter === action.filter ? state : { ...state, filter: action.filter };
    case 'RESET':
      return INITIAL_${safe.toUpperCase()}_STATE;
  }
}

// Pure derived selectors — never mirror these into separate state!
export const selectVisibleItems = (state: ${safe}State) =>
  state.filter === 'active' ? state.items.filter((it) => it.active) : state.items;

export const selectActiveCount = (state: ${safe}State) =>
  state.items.reduce((acc, it) => acc + (it.active ? 1 : 0), 0);`;

  if (framework === 'react') {
    return `import { useMemo, useReducer } from 'react';

${base}

export function use${safe}() {
  const [state, dispatch] = useReducer(${safe.toLowerCase()}Reducer, INITIAL_${safe.toUpperCase()}_STATE);
  const visibleItems = useMemo(() => selectVisibleItems(state), [state]);
  const activeCount = useMemo(() => selectActiveCount(state), [state]);
  return { state, visibleItems, activeCount, dispatch };
}`;
  }

  return `${base}

export function create${safe}Store(initial = INITIAL_${safe.toUpperCase()}_STATE) {
  let state = initial;
  const listeners = new Set<(s: ${safe}State) => void>();
  return {
    getState: () => state,
    dispatch(action: ${safe}Action) {
      const next = ${safe.toLowerCase()}Reducer(state, action);
      if (next !== state) {
        state = next;
        listeners.forEach((fn) => fn(state));
      }
    },
    subscribe(fn: (s: ${safe}State) => void) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}`;
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(`Usage: node scripts/generate.mjs [options]

Options:
  --scan <path>         Audit React/TS files for bidirectional useEffect setState loops
  --entity <Name>       Domain entity name for reducer scaffold (default: Workspace)
  --framework <target>  react | vanilla (default: react)
  --json                Output structured JSON
`);
    return;
  }

  if (flags.scan) {
    const report = scanBidirectionalEffects(String(flags.scan));
    if (flags.json) {
      console.log(JSON.stringify({ spell: 'unidirectional-data-flow', mode: 'scan', ...report }, null, 2));
      return;
    }
    console.log(`Scanned ${report.scannedFiles} file(s). Potential bidirectional effect syncs: ${report.findings.length}`);
    for (const f of report.findings) {
      console.log(`- ${f.file}:${f.line} — ${f.issue}\n  Fix: ${f.suggestion}`);
    }
    return;
  }

  const entity = strFlag(flags, 'entity', 'Workspace');
  const framework = strFlag(flags, 'framework', 'react', ['react', 'vanilla']);
  const code = buildScaffold(entity, framework);

  if (flags.json) {
    console.log(JSON.stringify({ spell: 'unidirectional-data-flow', entity, framework, code }, null, 2));
    return;
  }
  console.log(code);
}

main();
