#!/usr/bin/env node
/**
 * SpellTip · Bento Grid (#023) Concentric Responsive Grid Generator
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

const LAYOUTS = {
  'hero-4': [
    { cls: 'bento-hero', colSpan: 2, rowSpan: 2, label: 'Primary Hero Specimen (2x2)' },
    { cls: 'bento-wide', colSpan: 2, rowSpan: 1, label: 'Secondary Highlight (2x1)' },
    { cls: 'bento-tile', colSpan: 1, rowSpan: 1, label: 'Metric A (1x1)' },
    { cls: 'bento-tile', colSpan: 1, rowSpan: 1, label: 'Metric B (1x1)' },
  ],
  'editorial-3': [
    { cls: 'bento-hero', colSpan: 2, rowSpan: 2, label: 'Feature Story (2x2)' },
    { cls: 'bento-tile', colSpan: 1, rowSpan: 1, label: 'Callout (1x1)' },
    { cls: 'bento-tile', colSpan: 1, rowSpan: 1, label: 'Quote / Stat (1x1)' },
    { cls: 'bento-wide', colSpan: 3, rowSpan: 1, label: 'Full-Span Strip (3x1)' },
  ],
  'metrics-6': [
    { cls: 'bento-wide', colSpan: 2, rowSpan: 1, label: 'North-Star KPI (2x1)' },
    { cls: 'bento-tile', colSpan: 1, rowSpan: 1, label: 'KPI 2 (1x1)' },
    { cls: 'bento-tile', colSpan: 1, rowSpan: 1, label: 'KPI 3 (1x1)' },
    { cls: 'bento-tile', colSpan: 1, rowSpan: 1, label: 'KPI 4 (1x1)' },
    { cls: 'bento-wide', colSpan: 2, rowSpan: 1, label: 'Trend Chart (2x1)' },
    { cls: 'bento-tile', colSpan: 1, rowSpan: 1, label: 'Status (1x1)' },
  ],
};

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(`Usage: node scripts/generate.mjs [options]

Options:
  --cols <n>          Desktop grid columns: 3 | 4 (default: 4)
  --gap <px>          Grid gutter in px (default: 12)
  --outer-radius <px> Outer frame border-radius in px (default: 24)
  --padding <px>      Outer frame padding in px (default: 10)
  --layout <preset>   hero-4 | editorial-3 | metrics-6 (default: hero-4)
  --format <type>     css | html | json (default: css)
  --json              Alias for --format json
`);
    return;
  }

  const layoutName = strFlag(flags, 'layout', 'hero-4', Object.keys(LAYOUTS));
  const cols = Math.round(numFlag(flags, 'cols', layoutName === 'editorial-3' ? 3 : 4, 2, 6));
  const gap = numFlag(flags, 'gap', 12, 4, 48);
  const outerRadius = numFlag(flags, 'outer-radius', 24, 0, 64);
  const padding = numFlag(flags, 'padding', 10, 0, 48);
  const format = flags.json ? 'json' : strFlag(flags, 'format', 'css', ['css', 'html', 'json']);

  const innerRadius = Math.max(4, outerRadius - padding);
  const tiles = LAYOUTS[layoutName];

  const css = `.bento-shell {
  container-type: inline-size;
  padding: ${padding}px;
  border-radius: ${outerRadius}px;
}

.bento-grid {
  display: grid;
  grid-template-columns: repeat(${cols}, minmax(0, 1fr));
  grid-auto-rows: minmax(140px, auto);
  gap: ${gap}px;
}

.bento-tile,
.bento-hero,
.bento-wide {
  /* Concentric rule: R_inner = max(4px, R_outer - padding) */
  border-radius: ${innerRadius}px;
  padding: 20px;
  min-width: 0;
}

.bento-hero { grid-column: span 2; grid-row: span 2; }
.bento-wide { grid-column: span 2; }

@container (max-width: 720px) {
  .bento-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .bento-hero, .bento-wide { grid-column: span 2; grid-row: span 1; }
}

@container (max-width: 460px) {
  .bento-grid { grid-template-columns: 1fr; }
  .bento-hero, .bento-wide { grid-column: span 1; }
}`;

  const html = `<section class="bento-shell">
  <div class="bento-grid">
${tiles.map((t) => `    <article class="${t.cls}">${t.label}</article>`).join('\n')}
  </div>
</section>`;

  if (format === 'json') {
    console.log(JSON.stringify({ spell: 'bento-grid', cols, gap, outerRadius, padding, innerRadius, tiles, css, html }, null, 2));
    return;
  }
  console.log(format === 'html' ? `${html}\n\n<style>\n${css}\n</style>` : css);
}

main();
