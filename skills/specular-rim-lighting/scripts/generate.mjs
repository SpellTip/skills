#!/usr/bin/env node
/**
 * SpellTip · Specular Rim Lighting (#201) Directional 1px Rim CSS Generator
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
  --mode <theme>     dark | light (default: dark)
  --intensity <0..1> Top-edge highlight alpha (default: 0.26 for dark, 0.85 for light)
  --angle <deg>      Light gradient angle in deg (default: 180 = overhead)
  --radius <px>      Surface border-radius in px (default: 16)
  --surface <hex>    Base surface hex (default: #161618 dark, #F7F7F8 light)
  --selector <css>   CSS selector (default: .specular-card)
  --json             Output structured JSON
`);
    return;
  }

  const mode = strFlag(flags, 'mode', 'dark', ['dark', 'light']);
  const intensity = numFlag(flags, 'intensity', mode === 'dark' ? 0.26 : 0.85, 0.05, 1.0);
  const angle = numFlag(flags, 'angle', 180, 0, 360);
  const radius = numFlag(flags, 'radius', 16, 0, 128);
  const surface = strFlag(flags, 'surface', mode === 'dark' ? '#161618' : '#F7F7F8');
  const selector = strFlag(flags, 'selector', '.specular-card');

  const midAlpha = Number((intensity * 0.28).toFixed(3));
  const lowAlpha = Number((intensity * 0.06).toFixed(3));
  const topInset = Number(Math.min(0.95, intensity * 1.15).toFixed(3));

  const css = mode === 'dark'
    ? `${selector} {
  position: relative;
  border-radius: ${radius}px;
  background: linear-gradient(${angle}deg, rgba(255, 255, 255, 0.045), rgba(255, 255, 255, 0.01) 42%), ${surface};
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, ${topInset}),
    inset 0 -1px 0 rgba(0, 0, 0, 0.45),
    0 12px 32px rgba(0, 0, 0, 0.42);
}

${selector}::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1px;
  pointer-events: none;
  background: linear-gradient(
    ${angle}deg,
    rgba(255, 255, 255, ${intensity.toFixed(3)}) 0%,
    rgba(255, 255, 255, ${midAlpha}) 32%,
    rgba(255, 255, 255, ${lowAlpha}) 100%
  );
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  mask-composite: exclude;
}`
    : `${selector} {
  position: relative;
  border-radius: ${radius}px;
  background: linear-gradient(${angle}deg, #ffffff 0%, ${surface} 100%);
  border: 1px solid rgba(15, 23, 42, 0.09);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, ${intensity.toFixed(3)}),
    0 1px 2px rgba(15, 23, 42, 0.06),
    0 12px 24px -8px rgba(15, 23, 42, 0.12);
}`;

  if (flags.json) {
    console.log(JSON.stringify({
      spell: 'specular-rim-lighting',
      params: { mode, intensity, angle, radius, surface, selector },
      css,
    }, null, 2));
    return;
  }
  console.log(css);
}

main();
