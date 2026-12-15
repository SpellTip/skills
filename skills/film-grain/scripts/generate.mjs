#!/usr/bin/env node
/**
 * SpellTip · Film Grain (#208) Inline SVG feTurbulence CSS & Tailwind Generator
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
  --frequency <f>    feTurbulence baseFrequency 0.2..1.5 (default: 0.78)
  --octaves <n>      numOctaves 1..4 (default: 3)
  --opacity <a >     Overlay opacity 0.02..0.35 (default: 0.07)
  --blend <mode>     overlay | soft-light (default: overlay)
  --tile <px>        Tile size in px (default: 180)
  --format <type>    css | tailwind | json (default: css)
  --json             Alias for --format json
`);
    return;
  }

  const frequency = numFlag(flags, 'frequency', 0.78, 0.2, 1.5);
  const octaves = Math.round(numFlag(flags, 'octaves', 3, 1, 4));
  const opacity = numFlag(flags, 'opacity', 0.07, 0.02, 0.35);
  const blend = strFlag(flags, 'blend', 'overlay', ['overlay', 'soft-light']);
  const tile = Math.round(numFlag(flags, 'tile', 180, 64, 512));
  const format = flags.json ? 'json' : strFlag(flags, 'format', 'css', ['css', 'tailwind', 'json']);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${tile} ${tile}"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="${frequency.toFixed(2)}" numOctaves="${octaves}" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>`;
  const dataUri = `data:image/svg+xml,${encodeURIComponent(svg)}`;

  const css = `.grain-surface {
  position: relative;
  isolation: isolate;
}
.grain-surface::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: ${opacity.toFixed(2)};
  mix-blend-mode: ${blend};
  background-image: url("${dataUri}");
  background-size: ${tile}px ${tile}px;
}`;

  const tailwind = `<div class="relative isolate overflow-hidden">
  <div aria-hidden="true" class="pointer-events-none absolute inset-0 ${blend === 'overlay' ? 'mix-blend-overlay' : 'mix-blend-soft-light'}" style="opacity:${opacity.toFixed(2)};background-image:url('${dataUri}');background-size:${tile}px ${tile}px;"></div>
</div>`;

  if (format === 'json') {
    console.log(JSON.stringify({ spell: 'film-grain', frequency, octaves, opacity, blend, tile, dataUri, css, tailwind }, null, 2));
    return;
  }
  console.log(format === 'tailwind' ? tailwind : css);
}

main();
