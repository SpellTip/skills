#!/usr/bin/env node
/**
 * SpellTip · Layered Soft Shadows (#205) Geometric 2^n Tinted CSS Box-Shadow Generator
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

const HELP = `SpellTip Layered Soft Shadows — Geometric 2^n Tinted CSS Box-Shadow Generator

Usage:
  node scripts/generate.mjs [--layers 5] [--elevation 18] [--color 52,38,22] [--alpha 0.38] [--light-x 0.22] [--format css|tailwind|tokens|json] [--json]
`;

function parseRgb(raw) {
  const tokens = String(raw || '52,38,22').split(',').map((s) => s.trim());
  const parts = tokens.map((s) => (s === '' ? NaN : Number(s)));
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return [52, 38, 22];
  }
  return parts.map((n) => Math.max(0, Math.min(255, Math.round(n))));
}

function buildShadowStack(layers, elevation, rgb, totalAlpha, lightX) {
  const [r, g, b] = rgb;
  const rawWeights = [];
  for (let i = 0; i < layers; i++) {
    // Slightly higher density on tight contact umbra, tapering gently toward atmospheric halo
    rawWeights.push(1 - 0.52 * (i / Math.max(1, layers - 1)));
  }
  const weightSum = rawWeights.reduce((acc, v) => acc + v, 0);

  const items = [];
  let prevY = 0;
  let prevBlur = 0;
  for (let i = 0; i < layers; i++) {
    const t = layers === 1 ? 0 : i / (layers - 1);
    const geom = Math.pow(t, 1.85);
    const rawY = elevation * (0.08 + 1.48 * geom);
    const offsetY = Number(Math.max(i === 0 ? 1 : prevY + 0.5, rawY).toFixed(2));
    prevY = offsetY;
    const offsetX = Number((offsetY * lightX * 0.45).toFixed(2));
    const rawBlur = elevation * (0.14 + 2.96 * geom);
    const blur = Number(Math.max(i === 0 ? 1.5 : prevBlur + 1, rawBlur).toFixed(2));
    prevBlur = blur;
    const spread = i === 0 ? 0 : Number((-Math.min(10, elevation * 0.38 * geom)).toFixed(1));
    const alpha = Number(((totalAlpha * rawWeights[i]) / weightSum).toFixed(3));
    const css = `${offsetX}px ${offsetY}px ${blur}px ${spread}px rgba(${r}, ${g}, ${b}, ${alpha})`;
    items.push({ layer: i + 1, offsetX, offsetY, blur, spread, alpha, css });
  }
  return items;
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(HELP);
    return;
  }

  const layers = Math.round(numFlag(flags, 'layers', 5, 3, 6));
  const elevation = numFlag(flags, 'elevation', 18, 4, 64);
  const rgb = parseRgb(flags.color);
  const totalAlpha = numFlag(flags, 'alpha', 0.38, 0.14, 0.65);
  const lightX = numFlag(flags, 'light-x', 0.22, -1, 1);
  const format = flags.json ? 'json' : strFlag(flags, 'format', 'css', ['css', 'tailwind', 'tokens', 'json']);

  const stack = buildShadowStack(layers, elevation, rgb, totalAlpha, lightX);
  const boxShadowValue = stack.map((s) => s.css).join(',\n    ');
  const boxShadowInline = stack.map((s) => s.css).join(', ');

  const lowInline = buildShadowStack(layers, Math.max(4, Math.round(elevation * 0.4)), rgb, totalAlpha * 0.85, lightX).map((s) => s.css).join(', ');
  const highInline = buildShadowStack(layers, Math.min(64, Math.round(elevation * 1.85)), rgb, totalAlpha * 1.05, lightX).map((s) => s.css).join(', ');

  const css = `:root {
  --shadow-soft-low: ${lowInline};
  --shadow-soft-mid: ${boxShadowInline};
  --shadow-soft-high: ${highInline};
}

.elevated-card {
  box-shadow:
    ${boxShadowValue};
}`;

  const tailwind = `/* Tailwind CSS v4 theme token */
@theme {
  --shadow-soft: ${boxShadowInline};
}

/* Usage: <div class="rounded-xl bg-[#FCFBF7] shadow-soft">...</div> */`;

  const tokens = {
    low: lowInline,
    mid: boxShadowInline,
    high: highInline,
  };

  if (format === 'json') {
    console.log(JSON.stringify({
      spell: 'layered-soft-shadows',
      layers,
      elevation,
      rgb,
      totalAlpha,
      lightX,
      stack,
      css,
      tailwind,
      tokens,
    }, null, 2));
    return;
  }

  if (format === 'tailwind') {
    console.log(tailwind);
    return;
  }
  if (format === 'tokens') {
    console.log(JSON.stringify(tokens, null, 2));
    return;
  }
  console.log(css);
}

main();
