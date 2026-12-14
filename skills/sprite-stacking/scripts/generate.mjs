#!/usr/bin/env node
/**
 * SpellTip · Sprite Stacking (#136) Pseudo-3D Renderer & Starter Slice Sheet Generator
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

function buildStarterSvgSheet(preset, slices, size) {
  const width = slices * size;
  const parts = [];
  for (let i = 0; i < slices; i++) {
    const ox = i * size;
    const shade = Math.round(135 + (i / Math.max(1, slices - 1)) * 105);
    const fill = preset === 'car'
      ? (i < 2 ? '#3A3A3A' : i < slices - 3 ? `rgb(${shade}, ${Math.round(shade * 0.68)}, ${Math.round(shade * 0.28)})` : '#E6E2D3')
      : `rgb(${shade}, ${Math.round(shade * 0.92)}, ${Math.round(shade * 0.78)})`;
    const inset = preset === 'car' && i >= slices - 3 ? 3 : 2;
    const w = Math.max(4, size - inset * 2);
    parts.push(`  <rect x="${ox + inset}" y="${inset}" width="${w}" height="${w}" fill="${fill}" stroke="#10100F" stroke-width="1"/>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${size}" viewBox="0 0 ${width} ${size}" shape-rendering="crispEdges">
${parts.join('\n')}
</svg>`;
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(`Usage: node scripts/generate.mjs [options]

Options:
  --slices <n>       Number of vertical voxel layers (default: 12)
  --size <px>        Square slice width/height in px (default: 16)
  --spacing <px>     Vertical screen offset per layer (default: 1.5)
  --scale <n>        Pixel-art upscale factor (default: 4)
  --preset <shape>   crate | car (default: crate)
  --format <type>    canvas-ts | svg-sheet | json (default: canvas-ts)
  --json             Alias for --format json
`);
    return;
  }

  const slices = Math.round(numFlag(flags, 'slices', 12, 3, 64));
  const size = Math.round(numFlag(flags, 'size', 16, 8, 64));
  const spacing = numFlag(flags, 'spacing', 1.5, 0.5, 8);
  const scale = numFlag(flags, 'scale', 4, 1, 12);
  const preset = strFlag(flags, 'preset', 'crate', ['crate', 'car']);
  const format = flags.json ? 'json' : strFlag(flags, 'format', 'canvas-ts', ['canvas-ts', 'svg-sheet', 'json']);

  const svgSheet = buildStarterSvgSheet(preset, slices, size);
  const canvasTs = `/**
 * Pseudo-3D Sprite Stacking renderer (${slices} horizontal slices of ${size}x${size}px).
 * Draw bottom-to-top: translate UP in screen-Y first, THEN rotate each slice locally.
 */
export function drawSpriteStack(
  ctx: CanvasRenderingContext2D,
  sheet: HTMLImageElement | HTMLCanvasElement,
  cx: number,
  cy: number,
  angleRad: number,
  opts = { slices: ${slices}, sliceSize: ${size}, spacing: ${spacing}, scale: ${scale} },
): void {
  const { slices, sliceSize, spacing, scale } = opts;
  const drawSize = sliceSize * scale;
  const half = drawSize / 2;

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  for (let i = 0; i < slices; i++) {
    ctx.save();
    ctx.translate(cx, cy - i * spacing * scale);
    ctx.rotate(angleRad);
    ctx.drawImage(
      sheet,
      i * sliceSize, 0, sliceSize, sliceSize,
      -half, -half, drawSize, drawSize,
    );
    ctx.restore();
  }

  ctx.restore();
}`;

  if (flags.json) {
    console.log(JSON.stringify({ spell: 'sprite-stacking', slices, size, spacing, scale, preset, canvasTs, svgSheet }, null, 2));
    return;
  }
  console.log(format === 'svg-sheet' ? svgSheet : canvasTs);
}

main();
