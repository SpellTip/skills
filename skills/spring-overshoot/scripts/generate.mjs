#!/usr/bin/env node
/**
 * SpellTip · Spring Physics (#340) Damped Harmonic Oscillator & CSS linear() Generator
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
  snappy: { stiffness: 380, damping: 24, mass: 1.0 },
  bouncy: { stiffness: 260, damping: 14, mass: 1.0 },
  gentle: { stiffness: 180, damping: 20, mass: 1.0 },
  critical: { stiffness: 300, damping: 35, mass: 1.0 },
};

function simulateSpring(stiffness, damping, mass, sampleCount) {
  const dt = 1 / 120;
  const maxSteps = 300;
  let x = 0;
  let v = 0;
  const raw = [0];
  let settledStep = maxSteps;
  let maxVal = 0;

  for (let i = 1; i <= maxSteps; i++) {
    const a = (-stiffness * (x - 1) - damping * v) / mass;
    v += a * dt;
    x += v * dt;
    raw.push(x);
    if (x > maxVal) maxVal = x;
    if (settledStep === maxSteps && i > 12 && Math.abs(1 - x) < 0.002 && Math.abs(v) < 0.01) {
      settledStep = i;
    }
  }

  const endIdx = Math.min(maxSteps, Math.max(36, settledStep + 6));
  const durationSec = Number((endIdx * dt).toFixed(2));
  const points = [];
  for (let s = 0; s <= sampleCount; s++) {
    const idx = Math.round((s / sampleCount) * endIdx);
    points.push(Number((raw[idx] ?? 1).toFixed(4)));
  }
  points[0] = 0;
  points[points.length - 1] = 1;

  const zeta = Number((damping / (2 * Math.sqrt(stiffness * mass))).toFixed(3));
  const overshootPct = Math.max(0, Math.round((maxVal - 1) * 100));
  const regime = zeta < 0.98 ? 'underdamped' : zeta <= 1.05 ? 'critically-damped' : 'overdamped';
  return { points, durationSec, overshootPct, zeta, regime };
}

function renderAsciiCurve(points) {
  const rows = 9;
  const maxY = Math.max(1.2, ...points);
  const grid = Array.from({ length: rows }, () => Array(points.length).fill(' '));
  const targetRow = rows - 1 - Math.round((1 / maxY) * (rows - 1));
  for (let c = 0; c < points.length; c++) grid[targetRow][c] = '·';
  for (let c = 0; c < points.length; c++) {
    const r = Math.max(0, Math.min(rows - 1, rows - 1 - Math.round((points[c] / maxY) * (rows - 1))));
    grid[r][c] = '█';
  }
  return grid.map((row, idx) => `${idx === targetRow ? '1.0|' : '   |'}${row.join('')}`).join('\n');
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(`Usage: node scripts/generate.mjs [options]

Options:
  --preset <name>    snappy | bouncy | gentle | critical
  --stiffness <k>    Spring stiffness 80..800 (default: 260)
  --damping <c>      Damping coefficient 4..80 (default: 16)
  --mass <m>         Mass 0.4..4.0 (default: 1.0)
  --samples <n>      CSS linear() sample count 12..48 (default: 24)
  --format <type>    css | framer | ascii | json (default: css)
  --json             Alias for --format json
`);
    return;
  }

  const presetName = flags.preset ? strFlag(flags, 'preset', 'snappy', Object.keys(PRESETS)) : null;
  const base = presetName ? PRESETS[presetName] : { stiffness: 260, damping: 16, mass: 1.0 };
  const stiffness = numFlag(flags, 'stiffness', base.stiffness, 50, 1200);
  const damping = numFlag(flags, 'damping', base.damping, 2, 120);
  const mass = numFlag(flags, 'mass', base.mass, 0.2, 5.0);
  const samples = Math.round(numFlag(flags, 'samples', 24, 12, 48));
  const format = flags.json ? 'json' : strFlag(flags, 'format', 'css', ['css', 'framer', 'ascii', 'json']);

  const sim = simulateSpring(stiffness, damping, mass, samples);
  const linearStops = sim.points.map((v) => v.toFixed(3)).join(', ');

  const framer = `const springTransition = {
  type: "spring",
  stiffness: ${stiffness},
  damping: ${damping},
  mass: ${mass.toFixed(1)},
} as const; // ζ=${sim.zeta} (${sim.regime}), overshoot≈+${sim.overshootPct}%, settle≈${sim.durationSec}s`;

  const css = `/* ζ=${sim.zeta} (${sim.regime}) · overshoot≈+${sim.overshootPct}% · settle≈${sim.durationSec}s */
.spring-el {
  transition: transform ${sim.durationSec}s linear(${linearStops});
}

@media (prefers-reduced-motion: reduce) {
  .spring-el { transition: opacity 150ms ease-out; }
}`;

  if (format === 'json') {
    console.log(JSON.stringify({ spell: 'spring-overshoot', stiffness, damping, mass, ...sim, css, framer }, null, 2));
    return;
  }
  if (format === 'framer') return console.log(framer);
  if (format === 'ascii') {
    console.log(`Spring k=${stiffness} c=${damping} m=${mass} -> ζ=${sim.zeta} (${sim.regime}), overshoot +${sim.overshootPct}%, settle ${sim.durationSec}s\n`);
    console.log(renderAsciiCurve(sim.points));
    return;
  }
  console.log(`${framer}\n\n${css}`);
}

main();
