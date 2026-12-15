#!/usr/bin/env node
/**
 * SpellTip · OKLCH (#211) Perceptually Uniform Palette & Tailwind v4 Generator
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
  --lightness <L>    Perceptual lightness 0.35..0.90 (default: 0.72)
  --chroma <C>       Chroma 0.02..0.24 (default: 0.13)
  --base-hue <deg>   Starting hue 0..359 (default: 25)
  --steps <n>        Number of equidistant hues 3..12 (default: 6)
  --format <type>    css | tailwind | json (default: css)
  --json             Alias for --format json
`);
    return;
  }

  const L = numFlag(flags, 'lightness', 0.72, 0.35, 0.9);
  const C = numFlag(flags, 'chroma', 0.13, 0.02, 0.24);
  const baseHue = Math.round(numFlag(flags, 'base-hue', 25, 0, 359));
  const steps = Math.round(numFlag(flags, 'steps', 6, 3, 12));
  const format = flags.json ? 'json' : strFlag(flags, 'format', 'css', ['css', 'tailwind', 'json']);

  const swatches = Array.from({ length: steps }, (_, i) => {
    const hue = Math.round((baseHue + (i * 360) / steps) % 360);
    return { index: i + 1, name: `tone-${i + 1}`, hue, oklch: `oklch(${L.toFixed(2)} ${C.toFixed(2)} ${hue})` };
  });

  const fg = L >= 0.62 ? 'oklch(0.16 0.01 90)' : 'oklch(0.95 0.01 90)';
  const css = `:root {
${swatches.map((s) => `  --${s.name}: ${s.oklch};`).join('\n')}
  --tone-fg: ${fg};
}
.badge:hover {
  background: oklch(from var(--tone-1) calc(l + 0.06) c h);
}`;

  const tailwind = `@theme {
${swatches.map((s) => `  --color-${s.name}: ${s.oklch};`).join('\n')}
}`;

  if (format === 'json') {
    console.log(JSON.stringify({ spell: 'oklch', lightness: L, chroma: C, baseHue, swatches, css, tailwind }, null, 2));
    return;
  }
  console.log(format === 'tailwind' ? tailwind : css);
}

main();
