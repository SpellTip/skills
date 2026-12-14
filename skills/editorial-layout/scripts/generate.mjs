#!/usr/bin/env node
/**
 * SpellTip · Editorial Layout (#803) Print-Monograph Typography & Measure Generator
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
  --measure-ch <ch>  Optimal reading line length 52..74 (default: 64)
  --base-px <px>     Body prose font size 15..22 (default: 18)
  --scale <r>        Type ratio 1.2..1.5 (default: 1.333 = Perfect Fourth)
  --theme <mode>     paper | obsidian (default: paper)
  --json             Output structured JSON
`);
    return;
  }

  const measure = Math.round(numFlag(flags, 'measure-ch', 64, 52, 74));
  const basePx = numFlag(flags, 'base-px', 18, 15, 22);
  const scale = numFlag(flags, 'scale', 1.333, 1.2, 1.5);
  const theme = strFlag(flags, 'theme', 'paper', ['paper', 'obsidian']);

  const palette = theme === 'obsidian'
    ? { bg: '#141413', ink: '#E6E2D3', muted: '#8A867A', accent: '#D4A359', rule: 'rgba(230, 226, 211, 0.22)' }
    : { bg: '#FAF8F3', ink: '#171614', muted: '#6B665D', accent: '#9A3412', rule: 'rgba(23, 22, 20, 0.16)' };

  const h1 = Number((basePx * Math.pow(scale, 3)).toFixed(1));
  const h2 = Number((basePx * Math.pow(scale, 2)).toFixed(1));
  const lead = Number((basePx * scale).toFixed(1));

  const css = `:root {
  --ed-bg: ${palette.bg};
  --ed-ink: ${palette.ink};
  --ed-muted: ${palette.muted};
  --ed-accent: ${palette.accent};
  --ed-rule: ${palette.rule};
  --ed-measure: ${measure}ch;
  --ed-font-display: "Instrument Serif", "Newsreader", "Songti SC", Georgia, serif;
  --ed-font-body: "Newsreader", "Source Serif 4", Georgia, serif;
  --ed-font-meta: "IBM Plex Mono", ui-monospace, monospace;
}

.editorial-article {
  background: var(--ed-bg);
  color: var(--ed-ink);
  max-width: var(--ed-measure);
  margin-inline: auto;
  font-family: var(--ed-font-body);
  font-size: ${basePx}px;
  line-height: 1.68;
  text-wrap: pretty;
}

.editorial-eyebrow {
  font-family: var(--ed-font-meta);
  font-size: 11px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--ed-accent);
}

.editorial-title {
  font-family: var(--ed-font-display);
  font-size: clamp(${(h1 * 0.68).toFixed(1)}px, 5vw, ${h1}px);
  line-height: 1.06;
  letter-spacing: -0.02em;
  text-wrap: balance;
}

.editorial-lead {
  font-size: ${lead}px;
  line-height: 1.48;
  color: var(--ed-muted);
}

.editorial-pullquote {
  margin: 2.5rem 0;
  padding-left: 1.5rem;
  border-left: 2px solid var(--ed-accent);
  font-family: var(--ed-font-display);
  font-style: italic;
  font-size: ${h2}px;
  line-height: 1.25;
}`;

  if (flags.json) {
    console.log(JSON.stringify({ spell: 'editorial-layout', measure, basePx, scale, theme, palette, sizes: { h1, h2, lead, basePx }, css }, null, 2));
    return;
  }
  console.log(css);
}

main();
