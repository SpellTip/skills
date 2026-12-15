#!/usr/bin/env node
/**
 * SpellTip · Floyd–Steinberg Dithering (#239) Algorithm & 1-Bit SVG Ramp Generator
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

function ditherRampSvg(width, height, serpentine) {
  const buf = new Float32Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      buf[y * width + x] = x / Math.max(1, width - 1);
    }
  }
  const rects = [];
  for (let y = 0; y < height; y++) {
    const rev = serpentine && y % 2 === 1;
    for (let i = 0; i < width; i++) {
      const x = rev ? width - 1 - i : i;
      const idx = y * width + x;
      const oldVal = buf[idx];
      const newVal = oldVal >= 0.5 ? 1 : 0;
      if (newVal === 1) rects.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="#E6E2D3"/>`);
      const err = oldVal - newVal;
      const dir = rev ? -1 : 1;
      if (x + dir >= 0 && x + dir < width) buf[idx + dir] += (err * 7) / 16;
      if (y + 1 < height) {
        if (x - dir >= 0 && x - dir < width) buf[idx + width - dir] += (err * 3) / 16;
        buf[idx + width] += (err * 5) / 16;
        if (x + dir >= 0 && x + dir < width) buf[idx + width + dir] += (err * 1) / 16;
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#10100F"/>${rects.join('')}</svg>`;
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(`Usage: node scripts/generate.mjs [options]

Options:
  --width <px>        Sample ramp width (default: 64)
  --height <px>       Sample ramp height (default: 16)
  --serpentine <bool> Alternate row scan direction true | false (default: true)
  --format <type>     ts | svg | json (default: ts)
  --json              Alias for --format json
`);
    return;
  }

  const width = Math.round(numFlag(flags, 'width', 64, 8, 256));
  const height = Math.round(numFlag(flags, 'height', 16, 4, 128));
  const serpentine = strFlag(flags, 'serpentine', 'true', ['true', 'false']) === 'true';
  const format = flags.json ? 'json' : strFlag(flags, 'format', 'ts', ['ts', 'svg', 'json']);

  const ts = `export function floydSteinberg1Bit(lum: Float32Array, w: number, h: number, serpentine = ${serpentine}): Uint8Array {
  const buf = new Float32Array(lum);
  const out = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    const rev = serpentine && (y & 1) === 1;
    const dir = rev ? -1 : 1;
    for (let i = 0; i < w; i++) {
      const x = rev ? w - 1 - i : i;
      const idx = y * w + x;
      const oldVal = buf[idx];
      const newVal = oldVal >= 0.5 ? 1 : 0;
      out[idx] = newVal;
      const err = oldVal - newVal;
      if (x + dir >= 0 && x + dir < w) buf[idx + dir] += (err * 7) / 16;
      if (y + 1 < h) {
        if (x - dir >= 0 && x - dir < w) buf[idx + w - dir] += (err * 3) / 16;
        buf[idx + w] += (err * 5) / 16;
        if (x + dir >= 0 && x + dir < w) buf[idx + w + dir] += (err * 1) / 16;
      }
    }
  }
  return out;
}`;

  const svg = ditherRampSvg(width, height, serpentine);

  if (format === 'json') {
    console.log(JSON.stringify({ spell: 'floyd-steinberg-dithering', width, height, serpentine, kernel: { right: '7/16', bottomLeft: '3/16', bottom: '5/16', bottomRight: '1/16' }, ts, svg }, null, 2));
    return;
  }
  console.log(format === 'svg' ? svg : ts);
}

main();
