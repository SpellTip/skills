#!/usr/bin/env node
/**
 * SpellTip · Retro Terminal (#804) Phosphor Palette & CRT Scanline CSS Generator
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

const PHOSPHORS = {
  amber: { bg: '#0D0A04', ink: '#FFB000', dim: '#9C6D0A', glowRgb: '255, 176, 0', label: 'P3 Amber Phosphor' },
  green: { bg: '#040D06', ink: '#33FF66', dim: '#1E8A3B', glowRgb: '51, 255, 102', label: 'P1 Green Phosphor' },
  ice: { bg: '#050A0E', ink: '#7CE8FF', dim: '#3B7C8C', glowRgb: '124, 232, 255', label: 'P4 Cold Phosphor' },
  paper: { bg: '#10100F', ink: '#E6E2D3', dim: '#8A867A', glowRgb: '230, 226, 211', label: 'Bone Phosphor' },
};

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(`Usage: node scripts/generate.mjs [options]

Options:
  --phosphor <type>         amber | green | ice | paper (default: amber)
  --scanline-opacity <0-1>  Scanline darkness 0.04..0.24 (default: 0.14)
  --glow <0..1>             Phosphor text-shadow bloom intensity (default: 0.35)
  --json                    Output structured JSON
`);
    return;
  }

  const phosphor = strFlag(flags, 'phosphor', 'amber', Object.keys(PHOSPHORS));
  const scanlineOpacity = numFlag(flags, 'scanline-opacity', 0.14, 0.04, 0.24);
  const glow = numFlag(flags, 'glow', 0.35, 0, 0.75);
  const p = PHOSPHORS[phosphor];

  const css = `/* ${p.label} */
.crt-terminal {
  position: relative;
  overflow: hidden;
  background: radial-gradient(ellipse at 50% 45%, rgba(${p.glowRgb}, 0.08), transparent 72%), ${p.bg};
  color: ${p.ink};
  font-family: "IBM Plex Mono", "JetBrains Mono", ui-monospace, monospace;
  font-variant-numeric: tabular-nums;
  border: 1px solid rgba(${p.glowRgb}, 0.35);
  text-shadow: 0 0 6px rgba(${p.glowRgb}, ${glow.toFixed(2)});
}

.crt-terminal::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    repeating-linear-gradient(
      to bottom,
      rgba(0, 0, 0, 0) 0px,
      rgba(0, 0, 0, 0) 2px,
      rgba(0, 0, 0, ${scanlineOpacity.toFixed(2)}) 3px,
      rgba(0, 0, 0, ${scanlineOpacity.toFixed(2)}) 4px
    ),
    radial-gradient(ellipse at center, transparent 62%, rgba(0, 0, 0, 0.45) 100%);
}

.crt-cursor {
  display: inline-block;
  width: 0.6em;
  height: 1.05em;
  vertical-align: -0.15em;
  background: ${p.ink};
  animation: crt-blink 1.05s steps(1, end) infinite;
}

@keyframes crt-blink { 50% { opacity: 0; } }

@media (prefers-reduced-motion: reduce) {
  .crt-cursor { animation: none; }
}`;

  if (flags.json) {
    console.log(JSON.stringify({ spell: 'retro-terminal', phosphor, palette: p, scanlineOpacity, glow, css }, null, 2));
    return;
  }
  console.log(css);
}

main();
