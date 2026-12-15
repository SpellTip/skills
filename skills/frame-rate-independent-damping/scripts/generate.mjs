#!/usr/bin/env node
/**
 * SpellTip · Frame-Rate-Independent Damping (#137) Solver & Engine Code Generator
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
  --half-life-ms <ms>  Time in ms to close 50% of gap (default: 80)
  --engine <target>    ts | unity | godot (default: ts)
  --json               Output structured JSON
`);
    return;
  }

  const halfLifeMs = numFlag(flags, 'half-life-ms', 80, 10, 2000);
  const engine = strFlag(flags, 'engine', 'ts', ['ts', 'unity', 'godot']);
  const lambda = Math.LN2 / (halfLifeMs / 1000);
  const settle99Ms = Math.round((Math.log(100) / lambda) * 1000);
  const perFps = {
    fps30: Number((1 - Math.exp(-lambda / 30)).toFixed(4)),
    fps60: Number((1 - Math.exp(-lambda / 60)).toFixed(4)),
    fps120: Number((1 - Math.exp(-lambda / 120)).toFixed(4)),
    fps144: Number((1 - Math.exp(-lambda / 144)).toFixed(4)),
  };

  const lam = lambda.toFixed(3);
  const code = engine === 'unity'
    ? `public static float Damp(float a, float b, float lambda, float dt) => Mathf.Lerp(a, b, 1f - Mathf.Exp(-lambda * Mathf.Min(dt, 0.1f)));\n// Half-life ${halfLifeMs}ms -> lambda = ${lam}f`
    : engine === 'godot'
      ? `func damp(a: float, b: float, lam: float, dt: float) -> float:\n    return lerpf(a, b, 1.0 - exp(-lam * minf(dt, 0.1)))\n# Half-life ${halfLifeMs}ms -> lambda = ${lam}`
      : `export function damp(a: number, b: number, lambda: number, dt: number): number {\n  return a + (b - a) * (1 - Math.exp(-lambda * Math.min(dt, 0.1)));\n}\n// Half-life ${halfLifeMs}ms -> lambda = ${lam}, 99% settle = ${settle99Ms}ms`;

  if (flags.json) {
    console.log(JSON.stringify({ spell: 'frame-rate-independent-damping', halfLifeMs, lambda: Number(lam), settle99Ms, perFps, engine, code }, null, 2));
    return;
  }
  console.log(code);
}

main();
