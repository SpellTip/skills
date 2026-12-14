#!/usr/bin/env node
/**
 * SpellTip · Rubber-Banding (#041) iOS Asymptotic Overscroll Solver & Generator
 * Formula: f(x, d, c) = (x * d * c) / (d + c * x)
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

function rubberBand(distance, dimension, coefficient = 0.55) {
  const abs = Math.abs(distance);
  if (abs === 0 || dimension <= 0) return 0;
  return Math.sign(distance) * ((abs * dimension * coefficient) / (dimension + coefficient * abs));
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(`Usage: node scripts/generate.mjs [options]

Options:
  --dimension <px>     Container dimension / asymptote ceiling in px (default: 400)
  --coefficient <c>    Initial resistance slope at x=0 (default: 0.55, iOS standard)
  --format <type>      ts | table | json (default: ts)
  --json               Alias for --format json
`);
    return;
  }

  const dimension = numFlag(flags, 'dimension', 400, 32, 4000);
  const coefficient = numFlag(flags, 'coefficient', 0.55, 0.1, 0.95);
  const format = flags.json ? 'json' : strFlag(flags, 'format', 'ts', ['ts', 'table', 'json']);

  const samples = [0, 20, 50, 100, 200, 400, 800].map((pull) => {
    const out = Number(rubberBand(pull, dimension, coefficient).toFixed(2));
    return { pullPx: pull, outputPx: out, effectiveRatio: pull === 0 ? coefficient : Number((out / pull).toFixed(3)) };
  });

  const ts = `/**
 * iOS UIScrollView asymptotic rubber-banding resistance.
 * f(x, d, c) = (x * d * c) / (d + c * x)
 */
export function rubberBand(
  overscrollPx: number,
  dimensionPx = ${dimension},
  coefficient = ${coefficient},
): number {
  const abs = Math.abs(overscrollPx);
  if (abs === 0 || dimensionPx <= 0) return 0;
  return Math.sign(overscrollPx) * ((abs * dimensionPx * coefficient) / (dimensionPx + coefficient * abs));
}

export function rubberBandClamp(
  value: number,
  min: number,
  max: number,
  dimensionPx = ${dimension},
  coefficient = ${coefficient},
): number {
  if (value < min) return min + rubberBand(value - min, dimensionPx, coefficient);
  if (value > max) return max + rubberBand(value - max, dimensionPx, coefficient);
  return value;
}`;

  if (format === 'json') {
    console.log(JSON.stringify({ spell: 'rubber-banding', dimension, coefficient, samples, ts }, null, 2));
    return;
  }
  if (format === 'table') {
    console.log(`Rubber-banding curve (dimension=${dimension}px, c=${coefficient}):`);
    for (const s of samples) {
      console.log(`  pull ${String(s.pullPx).padStart(4)}px -> offset ${String(s.outputPx).padStart(6)}px (ratio ${s.effectiveRatio})`);
    }
    return;
  }
  console.log(ts);
}

main();
