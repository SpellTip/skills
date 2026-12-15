#!/usr/bin/env node
/**
 * SpellTip · Streaming Markdown Stabilizer (#344) Virtual Delimiter Closer & TS Generator
 */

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

const FENCE = String.fromCharCode(96, 96, 96);
const TICK = String.fromCharCode(96);

function stabilizeMarkdown(raw) {
  let out = raw;
  const lines = out.split('\n');
  let inFence = false;
  for (const line of lines) {
    if (line.startsWith(FENCE)) inFence = !inFence;
  }
  if (inFence) {
    return out + (out.endsWith('\n') ? FENCE : '\n' + FENCE);
  }
  // Track open inline delimiters on a LIFO stack; ignore ** inside inline code spans
  const stack = [];
  for (let i = 0; i < out.length; i++) {
    const ch = out[i];
    const inCode = stack.length > 0 && stack[stack.length - 1] === TICK;
    if (ch === TICK) {
      if (inCode) stack.pop();
      else stack.push(TICK);
      continue;
    }
    if (!inCode && ch === '*' && out[i + 1] === '*') {
      if (stack.length > 0 && stack[stack.length - 1] === '**') stack.pop();
      else stack.push('**');
      i++;
    }
  }
  while (stack.length > 0) {
    out += stack.pop();
  }
  return out;
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(`Usage: node scripts/generate.mjs [options]

Options:
  --sample <md>      Optional partial Markdown string to stabilize live
  --format <type>    ts | json (default: ts)
  --json             Alias for --format json
`);
    return;
  }

  const sample = strFlag(flags, 'sample', 'Use **exponential damping with ' + TICK + '1 - exp(-dt)');
  const format = flags.json ? 'json' : strFlag(flags, 'format', 'ts', ['ts', 'json']);
  const stabilizedSample = stabilizeMarkdown(sample);

  const ts = [
    'const FENCE = String.fromCharCode(96, 96, 96);',
    'const TICK = String.fromCharCode(96);',
    'export function stabilizeStreamingMarkdown(raw: string): string {',
    '  let out = raw;',
    '  let inFence = false;',
    '  for (const line of out.split("\\n")) {',
    '    if (line.startsWith(FENCE)) inFence = !inFence;',
    '  }',
    '  if (inFence) {',
    '    return out + (out.endsWith("\\n") ? FENCE : "\\n" + FENCE);',
    '  }',
    '  const stack: string[] = [];',
    '  for (let i = 0; i < out.length; i++) {',
    '    const ch = out[i];',
    '    const inCode = stack.length > 0 && stack[stack.length - 1] === TICK;',
    '    if (ch === TICK) {',
    '      if (inCode) stack.pop();',
    '      else stack.push(TICK);',
    '      continue;',
    '    }',
    '    if (!inCode && ch === "*" && out[i + 1] === "*") {',
    '      if (stack.length > 0 && stack[stack.length - 1] === "**") stack.pop();',
    '      else stack.push("**");',
    '      i++;',
    '    }',
    '  }',
    '  while (stack.length > 0) {',
    '    out += stack.pop();',
    '  }',
    '  return out;',
    '}',
  ].join('\n');

  if (format === 'json') {
    console.log(JSON.stringify({ spell: 'streaming-markdown-stabilizer', sample, stabilizedSample, ts }, null, 2));
    return;
  }
  console.log(`// Stabilized preview: ${stabilizedSample}\n\n${ts}`);
}

main();
