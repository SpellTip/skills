#!/usr/bin/env node
/**
 * SpellTip · Halftone Screening (#210) Rotated Area-Preserving Halftone Generator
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

const HELP = `SpellTip Halftone Screening — Rotated Area-Preserving Dot Screen Generator

Usage:
  node scripts/generate.mjs [--angle 45] [--pitch 8] [--max-ratio 0.67] [--ink "#151412"] [--paper "#EFE9DB"] [--width 240] [--height 80] [--format svg|glsl|ts|json] [--json]
`;

function sanitizeHex(raw, fallback) {
  const s = String(raw || '').trim();
  return /^#[0-9a-fA-F]{3,8}$/.test(s) ? s : fallback;
}

function buildHalftoneRampSvg(width, height, angleDeg, pitch, maxRatio, inkHex, paperHex) {
  const rad = (angleDeg * Math.PI) / 180;
  const cosA = Math.cos(rad);
  const sinA = Math.sin(rad);
  const cx = width * 0.5;
  const cy = height * 0.5;
  const rMax = pitch * maxRatio;

  const corners = [[0, 0], [width, 0], [0, height], [width, height]];
  let uMin = Infinity, uMax = -Infinity, vMin = Infinity, vMax = -Infinity;
  for (const [x, y] of corners) {
    const rx = x - cx, ry = y - cy;
    const u = rx * cosA + ry * sinA;
    const v = -rx * sinA + ry * cosA;
    if (u < uMin) uMin = u;
    if (u > uMax) uMax = u;
    if (v < vMin) vMin = v;
    if (v > vMax) vMax = v;
  }

  const circles = [];
  for (let iv = Math.floor(vMin / pitch) - 1; iv <= Math.ceil(vMax / pitch) + 1; iv++) {
    const v = iv * pitch;
    for (let iu = Math.floor(uMin / pitch) - 1; iu <= Math.ceil(uMax / pitch) + 1; iu++) {
      const u = iu * pitch;
      const px = cx + u * cosA - v * sinA;
      const py = cy + u * sinA + v * cosA;
      if (px < -rMax || px > width + rMax || py < -rMax || py > height + rMax) continue;
      // Continuous left-to-right tonal ramp: L=0.98 (bright highlight) -> L=0.02 (deep shadow)
      const lum = Math.max(0.02, Math.min(0.98, 0.98 - (px / Math.max(1, width)) * 0.96));
      const r = rMax * Math.sqrt(Math.max(0, 1 - lum));
      if (r < 0.35) continue;
      circles.push(`  <circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="${r.toFixed(2)}" />`);
    }
  }

  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">`,
    `  <defs><clipPath id="plate"><rect width="${width}" height="${height}" /></clipPath></defs>`,
    `  <rect width="${width}" height="${height}" fill="${paperHex}" />`,
    `  <g clip-path="url(#plate)" fill="${inkHex}">`,
    ...circles,
    '  </g>',
    '</svg>',
  ].join('\n');

  return { svg, dotCount: circles.length };
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(HELP);
    return;
  }

  const angle = numFlag(flags, 'angle', 45, 0, 90);
  const pitch = numFlag(flags, 'pitch', 8, 3, 24);
  const maxRatio = numFlag(flags, 'max-ratio', 0.67, 0.45, 0.75);
  const ink = sanitizeHex(flags.ink, '#151412');
  const paper = sanitizeHex(flags.paper, '#EFE9DB');
  const width = Math.round(numFlag(flags, 'width', 240, 64, 640));
  const height = Math.round(numFlag(flags, 'height', 80, 32, 320));
  const format = flags.json ? 'json' : strFlag(flags, 'format', 'svg', ['svg', 'glsl', 'ts', 'json']);

  const { svg, dotCount } = buildHalftoneRampSvg(width, height, angle, pitch, maxRatio, ink, paper);
  const rad = (angle * Math.PI) / 180;
  const cosStr = Math.cos(rad).toFixed(5);
  const sinStr = Math.sin(rad).toFixed(5);

  const glsl = `// GLSL — Rotated Area-Preserving Halftone Screen (${angle}deg, pitch ${pitch}px, r = rMax * sqrt(1 - L))
float halftoneInkMask(vec2 fragCoord, float luminance) {
  const float PITCH = ${pitch.toFixed(2)};
  const float R_MAX = PITCH * ${maxRatio.toFixed(3)};
  mat2 rot = mat2(${cosStr}, -${sinStr}, ${sinStr}, ${cosStr});
  vec2 lattice = rot * fragCoord;
  vec2 cellOffset = mod(lattice, PITCH) - 0.5 * PITCH;
  float dist = length(cellOffset);
  float darkness = clamp(1.0 - luminance, 0.0, 1.0);
  if (darkness <= 0.0001) return 0.0;
  float radius = R_MAX * sqrt(darkness);
  float aa = 0.75;
  float mask = 1.0 - smoothstep(radius - aa, radius + aa, dist);
  return mask * smoothstep(0.0, aa, radius);
}`;

  const ts = `// TypeScript Canvas 2D — Rotated Area-Preserving Halftone Lattice (${angle}deg, pitch ${pitch}px)
export function renderHalftoneScreen(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  sampleLuminance: (x: number, y: number) => number,
  inkHex = '${ink}',
): void {
  const pitch = ${pitch};
  const rMax = pitch * ${maxRatio};
  const rad = (${angle} * Math.PI) / 180;
  const cosA = Math.cos(rad), sinA = Math.sin(rad);
  const cx = width * 0.5, cy = height * 0.5;
  const span = Math.ceil(Math.hypot(width, height) / (2 * pitch)) + 1;

  ctx.fillStyle = inkHex;
  ctx.beginPath();
  for (let iv = -span; iv <= span; iv++) {
    const v = iv * pitch;
    for (let iu = -span; iu <= span; iu++) {
      const u = iu * pitch;
      const px = cx + u * cosA - v * sinA;
      const py = cy + u * sinA + v * cosA;
      if (px < 0 || px > width || py < 0 || py > height) continue;
      const darkness = Math.max(0, Math.min(1, 1 - sampleLuminance(px, py)));
      const r = rMax * Math.sqrt(darkness);
      if (r < 0.35) continue;
      ctx.moveTo(px + r, py);
      ctx.arc(px, py, r, 0, Math.PI * 2);
    }
  }
  ctx.fill();
}`;

  if (format === 'json') {
    console.log(JSON.stringify({
      spell: 'halftone-screening',
      angle,
      pitch,
      maxRatio,
      ink,
      paper,
      width,
      height,
      dotCount,
      svg,
      glsl,
      ts,
    }, null, 2));
    return;
  }

  if (format === 'glsl') {
    console.log(glsl);
    return;
  }
  if (format === 'ts') {
    console.log(ts);
    return;
  }
  console.log(svg);
}

main();
