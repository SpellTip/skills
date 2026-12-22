#!/usr/bin/env node
/**
 * SpellTip · Ditherpunk (#806) True 1-Bit UI Token, Binary Bayer Tile & WCAG Contrast Generator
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

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

const PRESETS = {
  obsidian: {
    label: 'Obsidian Manuscript (SpellTip Signature)',
    ground: '#0E0E0D',
    surface: '#141413',
    ink: '#E6E2D3',
    accent: '#D4A359',
    accentInk: '#10100F',
    stageDot: '#524F47',
    shadowDot: '#D4A359',
  },
  mac1984: {
    label: 'Macintosh 1984 Archival Paper (HyperCard)',
    ground: '#DDD8C9',
    surface: '#F4F1E8',
    ink: '#111111',
    accent: '#C93822',
    accentInk: '#F4F1E8',
    stageDot: '#111111',
    shadowDot: '#111111',
  },
  playdate: {
    label: 'Playdate 1-Bit Reflective LCD & Warm Yellow Chassis',
    ground: '#FFC500',
    surface: '#B1AFA8',
    ink: '#181715',
    accent: '#FFC500',
    accentInk: '#181715',
    stageDot: '#181715',
    shadowDot: '#181715',
  },
};

function buildBayerTileDataUri(colorHex, level, cellPx) {
  const size = cellPx * 4;
  const parts = [];
  for (let y = 0; y < 4; y += 1) {
    for (let x = 0; x < 4; x += 1) {
      if (BAYER_4X4[y][x] < level) {
        parts.push(`M${x * cellPx} ${y * cellPx}h${cellPx}v${cellPx}h-${cellPx}z`);
      }
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><path fill="${colorHex}" d="${parts.join('')}"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

function buildPinstripeDataUri(colorHex) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4" viewBox="0 0 4 4" shape-rendering="crispEdges"><rect x="0" y="1" width="4" height="1" fill="${colorHex}"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return [20, 20, 19];
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

function relLuminance([r, g, b]) {
  const ch = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

function contrastRatio(hexA, hexB) {
  const l1 = relLuminance(hexToRgb(hexA));
  const l2 = relLuminance(hexToRgb(hexB));
  return Number(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2));
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(`Usage: node scripts/generate.mjs [options]

Options:
  --preset <name>   obsidian | mac1984 | playdate (default: obsidian)
  --cell-px <px>    1-bit Bayer pixel cell size 1..4 (default: 2)
  --pitch <px>      Alias for --cell-px (clamped to 1..4)
  --format <type>   css | tailwind | json (default: css)
  --json            Alias for --format json
`);
    return;
  }

  const presetKey = strFlag(flags, 'preset', 'obsidian', Object.keys(PRESETS));
  const cellPx = Math.round(
    flags['cell-px'] !== undefined
      ? numFlag(flags, 'cell-px', 2, 1, 4)
      : numFlag(flags, 'pitch', 2, 1, 4),
  );
  const tileSize = cellPx * 4;
  const format = flags.json ? 'json' : strFlag(flags, 'format', 'css', ['css', 'tailwind', 'json']);
  const p = PRESETS[presetKey];

  const tile25 = buildBayerTileDataUri(p.ink, 4, cellPx);
  const tile50Shadow = buildBayerTileDataUri(p.shadowDot, 8, cellPx);
  const tileStage25 = buildBayerTileDataUri(p.stageDot, 4, cellPx);
  const pinstripe = buildPinstripeDataUri(p.ink);

  const contrast = {
    inkOnSurface: contrastRatio(p.ink, p.surface),
    inkOnGround: contrastRatio(p.ink, p.ground),
    accentInkOnAccent: contrastRatio(p.accentInk, p.accent),
    wcagAaPass:
      contrastRatio(p.ink, p.surface) >= 4.5 &&
      contrastRatio(p.ink, p.ground) >= 4.5 &&
      contrastRatio(p.accentInk, p.accent) >= 4.5,
    wcagAaaPrimary: contrastRatio(p.ink, p.surface) >= 7.0,
  };

  const css = `/* SpellTip Ditherpunk (#806) — ${p.label}
 * Contrast: ink/surface=${contrast.inkOnSurface}:1, ink/ground=${contrast.inkOnGround}:1, accentInk/accent=${contrast.accentInkOnAccent}:1 (${contrast.wcagAaPass ? 'WCAG AA PASS' : 'CHECK CONTRAST'})
 * Rules: 0px radius, 2px borders, 50% checkerboard dither shadows, integer 12px/24px bitmap pixel fonts, zero alpha blur.
 */
:root {
  --dp-ground: ${p.ground};
  --dp-surface: ${p.surface};
  --dp-ink: ${p.ink};
  --dp-accent: ${p.accent};
  --dp-accent-ink: ${p.accentInk};
  --dp-radius: 0px;
  --dp-cell: ${cellPx}px;
  --dp-tile: ${tileSize}px;
  --dp-font-pixel: "Fusion Pixel 12 Prop", "Silkscreen", ui-monospace, monospace;
  --dp-font-pixel-mono: "Fusion Pixel 12 Mono", "IBM Plex Mono", ui-monospace, monospace;
}

.dp-pixel-type {
  font-family: var(--dp-font-pixel);
  font-size: 12px;
  font-weight: 400;
  font-synthesis: none;
  -webkit-font-smoothing: none;
  -moz-osx-font-smoothing: grayscale;
  font-smooth: never;
}

.dp-pixel-display {
  font-family: var(--dp-font-pixel);
  font-size: 24px;
  line-height: 1.08;
  font-weight: 400;
  font-synthesis: none;
  -webkit-font-smoothing: none;
}

.dp-stage {
  background-color: var(--dp-ground);
  background-image: ${tileStage25};
  background-size: var(--dp-tile) var(--dp-tile);
  image-rendering: pixelated;
}

.dp-window-wrap {
  position: relative;
}

.dp-window-wrap::before {
  content: "";
  position: absolute;
  inset: 0;
  transform: translate(6px, 6px);
  background-image: ${tile50Shadow};
  background-size: var(--dp-tile) var(--dp-tile);
  image-rendering: pixelated;
  pointer-events: none;
}

.dp-window {
  position: relative;
  background-color: var(--dp-surface);
  color: var(--dp-ink);
  border: 2px solid var(--dp-ink);
  border-radius: 0px;
  box-shadow: none;
}

.dp-titlebar {
  background-image: ${pinstripe};
  background-size: 4px 4px;
  border-bottom: 2px solid var(--dp-ink);
  image-rendering: pixelated;
}

.dp-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background-color: var(--dp-surface);
  color: var(--dp-ink);
  border: 2px solid var(--dp-ink);
  border-radius: 0px;
  font-family: var(--dp-font-pixel);
  font-size: 12px;
  font-weight: 400;
  text-transform: uppercase;
  cursor: pointer;
}

.dp-btn:hover {
  background-image: ${tile25};
  background-size: var(--dp-tile) var(--dp-tile);
  image-rendering: pixelated;
}

.dp-btn:active,
.dp-btn[aria-pressed="true"] {
  background-image: none;
  background-color: var(--dp-ink);
  color: var(--dp-surface);
  transform: translate(3px, 3px);
}`;

  const tailwind = `/* Tailwind v4 @utility definitions for true 1-bit Ditherpunk (${presetKey}, cell=${cellPx}px) */
@utility dp-dither-25 {
  background-image: ${tile25};
  background-size: ${tileSize}px ${tileSize}px;
  image-rendering: pixelated;
}

@utility dp-shadow-dither {
  background-image: ${tile50Shadow};
  background-size: ${tileSize}px ${tileSize}px;
  image-rendering: pixelated;
}

@utility dp-pinstripe {
  background-image: ${pinstripe};
  background-size: 4px 4px;
  image-rendering: pixelated;
}

/* Window + 12px bitmap pixel button */
class="rounded-none border-2 border-[${p.ink}] bg-[${p.surface}] text-[${p.ink}] font-pixel text-[12px] font-normal shadow-none"`;

  if (format === 'json') {
    console.log(JSON.stringify({
      spell: 'ditherpunk',
      preset: presetKey,
      cellPx,
      tilePx: tileSize,
      radiusPx: 0,
      tokens: p,
      contrast,
      css,
      tailwind,
    }, null, 2));
    return;
  }

  console.log(format === 'tailwind' ? tailwind : css);
}

main();
