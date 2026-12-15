#!/usr/bin/env node
/**
 * SpellTip · CSS Text-Wrap Balance (#238) Typography Rule Generator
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

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(`Usage: node scripts/generate.mjs [options]

Options:
  --heading-ch <n>   Max heading measure in ch (default: 22)
  --body-ch <n>      Max body paragraph measure in ch (default: 65)
  --format <type>    css | tailwind | json (default: css)
  --json             Alias for --format json
`);
    return;
  }

  const headingCh = Math.round(numFlag(flags, 'heading-ch', 22, 12, 48));
  const bodyCh = Math.round(numFlag(flags, 'body-ch', 65, 40, 90));
  const format = flags.json ? 'json' : strFlag(flags, 'format', 'css', ['css', 'tailwind', 'json']);

  const css = `h1, h2, h3, .card-title {
  text-wrap: balance;
  max-width: ${headingCh}ch;
}

p, .prose-copy {
  text-wrap: pretty;
  max-width: ${bodyCh}ch;
}`;

  const tailwind = `<!-- Tailwind CSS v4 -->
<h1 class="text-balance max-w-[${headingCh}ch]">Precision Typography Without Orphans</h1>
<p class="text-pretty max-w-[${bodyCh}ch]">Body paragraphs stay natural without stranding a single word.</p>`;

  if (format === 'json') {
    console.log(JSON.stringify({ spell: 'text-wrap-balance', headingCh, bodyCh, css, tailwind }, null, 2));
    return;
  }
  console.log(format === 'tailwind' ? tailwind : css);
}

main();
