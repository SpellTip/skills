#!/usr/bin/env node
/**
 * SpellTip · Swiss Style (#802) Modular Grid & Baseline-Locked Type Scale Generator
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

function snapToBaseline(px, baseline) {
  return Math.ceil(px / baseline) * baseline;
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(`Usage: node scripts/generate.mjs [options]

Options:
  --columns <n>     Grid columns (default: 12)
  --baseline <px>   Vertical rhythm baseline unit in px (default: 8)
  --base-px <px>    Body font size in px (default: 16)
  --ratio <r>       Modular type scale ratio (default: 1.414 = Augmented Fourth)
  --accent <hex>    Single signal accent hex (default: #E10600)
  --json            Output structured JSON
`);
    return;
  }

  const columns = Math.round(numFlag(flags, 'columns', 12, 4, 16));
  const baseline = Math.round(numFlag(flags, 'baseline', 8, 4, 12));
  const basePx = numFlag(flags, 'base-px', 16, 12, 24);
  const ratio = numFlag(flags, 'ratio', 1.414, 1.15, 1.618);
  const accent = strFlag(flags, 'accent', '#E10600');

  const steps = [
    { token: 'xs', exp: -1, tracking: '0.08em' },
    { token: 'body', exp: 0, tracking: '0em' },
    { token: 'lead', exp: 1, tracking: '-0.01em' },
    { token: 'h2', exp: 2, tracking: '-0.025em' },
    { token: 'h1', exp: 3, tracking: '-0.035em' },
    { token: 'display', exp: 4, tracking: '-0.04em' },
  ].map((s) => {
    const size = Number((basePx * Math.pow(ratio, s.exp)).toFixed(1));
    const lineHeight = snapToBaseline(size * (s.exp >= 2 ? 1.05 : 1.45), baseline);
    return { ...s, sizePx: size, lineHeightPx: lineHeight };
  });

  const css = `:root {
  --swiss-bg: #F5F4F0;
  --swiss-ink: #111111;
  --swiss-rule: rgba(17, 17, 17, 0.22);
  --swiss-accent: ${accent};
  --swiss-baseline: ${baseline}px;
  --swiss-gutter: ${baseline * 3}px;
  --swiss-font: "Helvetica Neue", "Inter", "Neue Haas Grotesk", system-ui, sans-serif;
${steps.map((s) => `  --swiss-size-${s.token}: ${s.sizePx}px;
  --swiss-lh-${s.token}: ${s.lineHeightPx}px;`).join('\n')}
}

.swiss-grid {
  display: grid;
  grid-template-columns: repeat(${columns}, minmax(0, 1fr));
  column-gap: var(--swiss-gutter);
  row-gap: calc(var(--swiss-baseline) * 4);
  font-family: var(--swiss-font);
  color: var(--swiss-ink);
  text-align: left;
}

.swiss-rule {
  border: 0;
  border-top: 1px solid var(--swiss-rule);
  margin: calc(var(--swiss-baseline) * 3) 0;
}

.swiss-display {
  font-size: var(--swiss-size-display);
  line-height: var(--swiss-lh-display);
  letter-spacing: -0.04em;
  font-weight: 700;
}`;

  if (flags.json) {
    console.log(JSON.stringify({ spell: 'swiss-style', columns, baseline, basePx, ratio, accent, steps, css }, null, 2));
    return;
  }
  console.log(css);
}

main();
