#!/usr/bin/env node
/**
 * SpellTip · Metaballs (#218) SVG Gooey Filter & SDF smin Generator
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

const PRESETS = {
  'pill-merge': { blur: 9, slope: 20, offset: -8, k: 0.22 },
  'liquid-nav': { blur: 12, slope: 24, offset: -10, k: 0.28 },
  'blob-loader': { blur: 10, slope: 18, offset: -7, k: 0.35 },
};

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(`Usage: node scripts/generate.mjs [options]

Options:
  --preset <name>    pill-merge | liquid-nav | blob-loader (default: pill-merge)
  --blur <px>        Gaussian blur stdDeviation (default from preset)
  --slope <n>        feColorMatrix alpha multiplier (default from preset)
  --offset <n>       feColorMatrix alpha bias (default from preset)
  --id <name>        SVG filter id (default: spelltip-gooey)
  --format <type>    svg-css | glsl | ts | json (default: svg-css)
  --json             Alias for --format json
`);
    return;
  }

  const presetName = strFlag(flags, 'preset', 'pill-merge', Object.keys(PRESETS));
  const preset = PRESETS[presetName];
  const blur = numFlag(flags, 'blur', preset.blur, 2, 32);
  const slope = numFlag(flags, 'slope', preset.slope, 6, 48);
  const offset = numFlag(flags, 'offset', preset.offset, -30, -1);
  const id = strFlag(flags, 'id', 'spelltip-gooey');
  const format = flags.json ? 'json' : strFlag(flags, 'format', 'svg-css', ['svg-css', 'glsl', 'ts', 'json']);

  const svg = `<svg aria-hidden="true" width="0" height="0" style="position:absolute">
  <defs>
    <filter id="${id}" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceGraphic" stdDeviation="${blur}" result="blur" />
      <feColorMatrix in="blur" mode="matrix" values="
        1 0 0 0 0
        0 1 0 0 0
        0 0 1 0 0
        0 0 0 ${slope} ${offset}
      " result="goo" />
      <feComposite in="SourceGraphic" in2="goo" operator="atop" />
    </filter>
  </defs>
</svg>`;

  const css = `.gooey-stage {
  position: relative;
  filter: url(#${id});
  isolation: isolate;
}
/* Keep crisp typography in a sibling overlay outside .gooey-stage */`;

  const glsl = `// Polynomial smooth minimum (Inigo Quilez) for liquid metaball bridges
float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}

float sdCircle(vec2 p, vec2 c, float r) {
  return length(p - c) - r;
}

float metaballField(vec2 p, vec2 c1, float r1, vec2 c2, float r2) {
  return smin(sdCircle(p, c1, r1), sdCircle(p, c2, r2), ${preset.k.toFixed(2)});
}`;

  const ts = `export function smin(a: number, b: number, k = ${preset.k}): number {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

export function metaballPotential(px: number, py: number, balls: readonly { x: number; y: number; r: number }[]): number {
  let sum = 0;
  for (const b of balls) {
    const dx = px - b.x;
    const dy = py - b.y;
    sum += (b.r * b.r) / (dx * dx + dy * dy + 1e-4);
  }
  return sum; // Inside surface when potential >= 1.0
}`;

  if (format === 'json') {
    console.log(JSON.stringify({ spell: 'metaballs', preset: presetName, blur, slope, offset, svg, css, glsl, ts }, null, 2));
    return;
  }
  if (format === 'glsl') return console.log(glsl);
  if (format === 'ts') return console.log(ts);
  console.log(`${svg}\n\n/* CSS */\n${css}`);
}

main();
