#!/usr/bin/env node
/**
 * SpellTip · Bayer Dithering (#209) Recursive Matrix, SVG, Canvas TS & GLSL Generator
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

function buildBayerMatrix(order) {
  if (order === 2) {
    return [
      [0, 2],
      [3, 1],
    ];
  }
  const half = buildBayerMatrix(order / 2);
  const n = half.length;
  const out = Array.from({ length: order }, () => Array(order).fill(0));
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const v = half[y][x] * 4;
      out[y][x] = v;
      out[y][x + n] = v + 2;
      out[y + n][x] = v + 3;
      out[y + n][x + n] = v + 1;
    }
  }
  return out;
}

function buildSvgPattern(matrix, intensity, fg, bg, pixelSize) {
  const n = matrix.length;
  const denom = n * n;
  const size = n * pixelSize;
  const rects = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const threshold = (matrix[y][x] + 0.5) / denom;
      if (intensity > threshold) {
        rects.push(`  <rect x="${x * pixelSize}" y="${y * pixelSize}" width="${pixelSize}" height="${pixelSize}" fill="${fg}"/>`);
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges">
  <rect width="${size}" height="${size}" fill="${bg}"/>
${rects.join('\n')}
</svg>`;
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(`Usage: node scripts/generate.mjs [options]

Options:
  --order <n>        Matrix size: 2 | 4 | 8 (default: 4)
  --intensity <0..1> Stipple density for SVG/CSS pattern (default: 0.35)
  --fg <hex>         Ink foreground color (default: #E6E2D3)
  --bg <hex>         Background color (default: #10100F)
  --pixel-size <px>  Logical dot size in px (default: 2)
  --format <type>    css | svg | ts | glsl | json (default: css)
  --json             Alias for --format json
`);
    return;
  }

  const order = Number(strFlag(flags, 'order', '4', ['2', '4', '8']));
  const intensity = numFlag(flags, 'intensity', 0.35, 0, 1);
  const fg = strFlag(flags, 'fg', '#E6E2D3');
  const bg = strFlag(flags, 'bg', '#10100F');
  const pixelSize = Math.round(numFlag(flags, 'pixel-size', 2, 1, 16));
  const format = flags.json ? 'json' : strFlag(flags, 'format', 'css', ['css', 'svg', 'ts', 'glsl', 'json']);

  const matrix = buildBayerMatrix(order);
  const denom = order * order;
  const normalized = matrix.map((row) => row.map((v) => Number(((v + 0.5) / denom).toFixed(4))));
  const svg = buildSvgPattern(matrix, intensity, fg, bg, pixelSize);
  const dataUri = `data:image/svg+xml,${encodeURIComponent(svg)}`;

  const css = `.bayer-dither-${order}x${order} {
  background-color: ${bg};
  background-image: url("${dataUri}");
  background-size: ${order * pixelSize}px ${order * pixelSize}px;
  image-rendering: pixelated;
}`;

  const ts = `export const BAYER_${order}X${order}: readonly (readonly number[])[] = ${JSON.stringify(normalized)};

export function bayerThreshold(x: number, y: number): number {
  const n = ${order};
  return BAYER_${order}X${order}[((y % n) + n) % n][((x % n) + n) % n];
}

export function ditherImageData(
  imageData: ImageData,
  fg: readonly [number, number, number] = [230, 226, 211],
  bg: readonly [number, number, number] = [16, 16, 15],
  pixelSize = ${pixelSize},
): ImageData {
  const { width, height, data } = imageData;
  for (let y = 0; y < height; y += pixelSize) {
    const gy = Math.floor(y / pixelSize);
    for (let x = 0; x < width; x += pixelSize) {
      const gx = Math.floor(x / pixelSize);
      const idx = (y * width + x) * 4;
      const lum = (0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) / 255;
      const color = lum * (data[idx + 3] / 255) > bayerThreshold(gx, gy) ? fg : bg;
      for (let dy = 0; dy < pixelSize && y + dy < height; dy++) {
        for (let dx = 0; dx < pixelSize && x + dx < width; dx++) {
          const p = ((y + dy) * width + (x + dx)) * 4;
          data[p] = color[0];
          data[p + 1] = color[1];
          data[p + 2] = color[2];
          data[p + 3] = 255;
        }
      }
    }
  }
  return imageData;
}`;

  const flat = matrix.flat();
  const glsl = `// ${order}x${order} Bayer ordered dithering (GLSL ES 3.0)
const float BAYER_${order}X${order}[${denom}] = float[${denom}](
  ${flat.map((v) => `${v}.0`).join(', ')}
);

float bayerThreshold(vec2 fragCoord, float pixelSize) {
  ivec2 p = ivec2(floor(fragCoord / pixelSize)) % ${order};
  return (BAYER_${order}X${order}[p.y * ${order} + p.x] + 0.5) / ${denom}.0;
}

float dither1Bit(vec3 rgb, vec2 fragCoord, float pixelSize) {
  float lum = dot(rgb, vec3(0.299, 0.587, 0.114));
  return step(bayerThreshold(fragCoord, pixelSize), lum);
}`;

  if (format === 'json') {
    console.log(JSON.stringify({ spell: 'bayer-dithering', order, matrix, normalized, css, svg, ts, glsl }, null, 2));
    return;
  }
  if (format === 'svg') return console.log(svg);
  if (format === 'ts') return console.log(ts);
  if (format === 'glsl') return console.log(glsl);
  console.log(css);
}

main();
