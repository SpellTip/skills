#!/usr/bin/env node
/**
 * SpellTip · Isometric Technical Drawing (#240) — Plain SVG Isometric Projection Generator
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

const HELP = `SpellTip Isometric Technical Drawing — Plain SVG Projection Generator

Usage:
  node scripts/generate.mjs [--preset pipeline|stack|manifold] [--load 0..100] [--explode 0..1] [--theme obsidian|blueprint|paper] [--no-xray] [--animate] [--format svg|json] [--json]

Examples:
  node scripts/generate.mjs --preset pipeline --load 72 --animate
  node scripts/generate.mjs --preset stack --explode 1 --theme blueprint
  node scripts/generate.mjs --preset pipeline --load 85 --json
`;

const COS30 = Math.sqrt(3) / 2;
const SIN30 = 0.5;
const ELLIPSE_RATIO = 1 / Math.sqrt(3); // sin(atan(1/sqrt(2))) ≈ 0.57735

const THEMES = {
  obsidian: {
    bg: '#10100F',
    ink: '#E6E2D3',
    muted: '#8A867A',
    accent: '#D4A359',
    top: '#1E1D1A',
    left: '#161614',
    right: '#121210',
    accentTop: '#2D2518',
    accentLeft: '#221C13',
    accentRight: '#191510',
    hatch: 'rgba(230,226,211,0.16)',
  },
  blueprint: {
    bg: '#0A192F',
    ink: '#E2F1FF',
    muted: '#7CA3C8',
    accent: '#5CE1E6',
    top: '#132C4E',
    left: '#0F2442',
    right: '#0B1B33',
    accentTop: '#163D5C',
    accentLeft: '#11324D',
    accentRight: '#0D263B',
    hatch: 'rgba(226,241,255,0.16)',
  },
  paper: {
    bg: '#F7F3EA',
    ink: '#1A1916',
    muted: '#6E6A60',
    accent: '#B84323',
    top: '#EFEADF',
    left: '#E4DEC9',
    right: '#D6CEB8',
    accentTop: '#F3DFD6',
    accentLeft: '#E9C9BC',
    accentRight: '#DBB09F',
    hatch: 'rgba(26,25,22,0.15)',
  },
};

function fmt(n) {
  return Number(n.toFixed(2));
}

function project(p, cx, cy, scale = 1) {
  return {
    x: cx + (p.x - p.y) * COS30 * scale,
    y: cy + ((p.x + p.y) * SIN30 - p.z) * scale,
  };
}

function pts(list) {
  return list.map((p) => `${fmt(p.x)},${fmt(p.y)}`).join(' ');
}

function renderBox(box, cx, cy, scale, theme, xray) {
  const { x0, x1, y0, y1, z0, z1, accent, id } = box;
  const p000 = project({ x: x0, y: y0, z: z0 }, cx, cy, scale);
  const p100 = project({ x: x1, y: y0, z: z0 }, cx, cy, scale);
  const p110 = project({ x: x1, y: y1, z: z0 }, cx, cy, scale);
  const p010 = project({ x: x0, y: y1, z: z0 }, cx, cy, scale);
  const p001 = project({ x: x0, y: y0, z: z1 }, cx, cy, scale);
  const p101 = project({ x: x1, y: y0, z: z1 }, cx, cy, scale);
  const p111 = project({ x: x1, y: y1, z: z1 }, cx, cy, scale);
  const p011 = project({ x: x0, y: y1, z: z1 }, cx, cy, scale);

  const stroke = accent ? theme.accent : theme.ink;
  const topFill = accent ? theme.accentTop : theme.top;
  const leftFill = accent ? theme.accentLeft : theme.left;
  const rightFill = accent ? theme.accentRight : theme.right;

  const hidden = xray
    ? `    <g stroke="${theme.muted}" stroke-opacity="0.4" stroke-width="0.85" stroke-dasharray="3 3">
      <line x1="${fmt(p000.x)}" y1="${fmt(p000.y)}" x2="${fmt(p100.x)}" y2="${fmt(p100.y)}"/>
      <line x1="${fmt(p000.x)}" y1="${fmt(p000.y)}" x2="${fmt(p010.x)}" y2="${fmt(p010.y)}"/>
      <line x1="${fmt(p000.x)}" y1="${fmt(p000.y)}" x2="${fmt(p001.x)}" y2="${fmt(p001.y)}"/>
    </g>`
    : '';

  return `  <g data-part="${id}">
    <polygon points="${pts([p010, p110, p111, p011])}" fill="${leftFill}"/>
    <polygon points="${pts([p110, p100, p101, p111])}" fill="${rightFill}"/>
    <polygon points="${pts([p110, p100, p101, p111])}" fill="url(#iso-hatch)"/>
    <polygon points="${pts([p001, p101, p111, p011])}" fill="${topFill}"/>
${hidden}
    <g stroke="${stroke}" stroke-opacity="0.48" stroke-width="0.95" stroke-linecap="round">
      <line x1="${fmt(p111.x)}" y1="${fmt(p111.y)}" x2="${fmt(p011.x)}" y2="${fmt(p011.y)}"/>
      <line x1="${fmt(p111.x)}" y1="${fmt(p111.y)}" x2="${fmt(p101.x)}" y2="${fmt(p101.y)}"/>
      <line x1="${fmt(p111.x)}" y1="${fmt(p111.y)}" x2="${fmt(p110.x)}" y2="${fmt(p110.y)}"/>
    </g>
    <polygon points="${pts([p001, p101, p100, p110, p010, p011])}" fill="none" stroke="${stroke}" stroke-width="1.7" stroke-linejoin="round"/>
  </g>`;
}

function renderCylinder(cyl, cx, cy, scale, theme, xray) {
  const bot = project({ x: cyl.cx, y: cyl.cy, z: cyl.z0 }, cx, cy, scale);
  const top = project({ x: cyl.cx, y: cyl.cy, z: cyl.z1 }, cx, cy, scale);
  const rx = cyl.r * scale;
  const ry = rx * ELLIPSE_RATIO;
  const stroke = cyl.accent ? theme.accent : theme.ink;
  const body = `M ${fmt(top.x - rx)} ${fmt(top.y)} L ${fmt(bot.x - rx)} ${fmt(bot.y)} A ${fmt(rx)} ${fmt(ry)} 0 0 0 ${fmt(bot.x + rx)} ${fmt(bot.y)} L ${fmt(top.x + rx)} ${fmt(top.y)} Z`;
  const hiddenArc = xray
    ? `    <path d="M ${fmt(bot.x - rx)} ${fmt(bot.y)} A ${fmt(rx)} ${fmt(ry)} 0 0 1 ${fmt(bot.x + rx)} ${fmt(bot.y)}" fill="none" stroke="${theme.muted}" stroke-opacity="0.4" stroke-width="0.85" stroke-dasharray="3 3"/>`
    : '';
  return `  <g data-part="${cyl.id}">
    <path d="${body}" fill="${theme.left}"/>
${hiddenArc}
    <path d="M ${fmt(bot.x - rx)} ${fmt(bot.y)} A ${fmt(rx)} ${fmt(ry)} 0 0 0 ${fmt(bot.x + rx)} ${fmt(bot.y)}" fill="none" stroke="${stroke}" stroke-width="1.7"/>
    <line x1="${fmt(top.x - rx)}" y1="${fmt(top.y)}" x2="${fmt(bot.x - rx)}" y2="${fmt(bot.y)}" stroke="${stroke}" stroke-width="1.7"/>
    <line x1="${fmt(top.x + rx)}" y1="${fmt(top.y)}" x2="${fmt(bot.x + rx)}" y2="${fmt(bot.y)}" stroke="${stroke}" stroke-width="1.7"/>
    <ellipse cx="${fmt(top.x)}" cy="${fmt(top.y)}" rx="${fmt(rx)}" ry="${fmt(ry)}" fill="${theme.top}" stroke="${stroke}" stroke-width="1.7"/>
  </g>`;
}

function buildScene(preset, load, explode) {
  const loadNorm = load / 100;
  const exp = explode;
  if (preset === 'stack') {
    return {
      primitives: [
        { kind: 'box', id: 'layer-0', x0: -48, x1: 48, y0: -48, y1: 48, z0: 0, z1: 14, accent: false },
        { kind: 'box', id: 'layer-1', x0: -40, x1: 40, y0: -40, y1: 40, z0: 16 + exp * 22, z1: 30 + exp * 22, accent: true },
        { kind: 'box', id: 'layer-2', x0: -32, x1: 32, y0: -32, y1: 32, z0: 32 + exp * 44, z1: 44 + exp * 44, accent: false },
        { kind: 'cylinder', id: 'core-cap', cx: 0, cy: 0, r: 16, z0: 44 + exp * 44, z1: 54 + exp * 44 + loadNorm * 18, accent: true },
      ],
      conduits: [],
    };
  }
  if (preset === 'manifold') {
    return {
      primitives: [
        { kind: 'box', id: 'manifold-bed', x0: -92, x1: 92, y0: -28, y1: 28, z0: 0, z1: 12, accent: false },
        { kind: 'cylinder', id: 'valve-a', cx: -56, cy: 0, r: 17, z0: 12, z1: 30 + loadNorm * 34, accent: false },
        { kind: 'cylinder', id: 'valve-b', cx: 0, cy: 0, r: 17, z0: 12, z1: 26 + loadNorm * 46, accent: true },
        { kind: 'cylinder', id: 'valve-c', cx: 56, cy: 0, r: 17, z0: 12, z1: 22 + loadNorm * 28, accent: false },
      ],
      conduits: [
        [{ x: -39, y: 0, z: 20 }, { x: -17, y: 0, z: 20 }],
        [{ x: 17, y: 0, z: 20 }, { x: 39, y: 0, z: 20 }],
      ],
    };
  }
  const egressH = Math.round(20 + loadNorm * 44);
  return {
    primitives: [
      { kind: 'box', id: 'ingest-plinth', x0: -98, x1: -56, y0: -22, y1: 22, z0: 0, z1: 10, accent: false },
      { kind: 'cylinder', id: 'ingest-cyl', cx: -77, cy: 0, r: 16, z0: 10, z1: 36 + loadNorm * 24, accent: false },
      { kind: 'box', id: 'core-base', x0: -24, x1: 24, y0: -24, y1: 24, z0: 0, z1: 14, accent: false },
      { kind: 'box', id: 'core-wafer', x0: -20, x1: 20, y0: -20, y1: 20, z0: 16 + exp * 18, z1: 30 + exp * 18, accent: true },
      { kind: 'box', id: 'core-cap', x0: -16, x1: 16, y0: -16, y1: 16, z0: 34 + exp * 36, z1: 46 + exp * 36, accent: false },
      { kind: 'box', id: 'egress-base', x0: 56, x1: 98, y0: -22, y1: 22, z0: 0, z1: 12, accent: false },
      { kind: 'box', id: 'egress-col', x0: 64, x1: 90, y0: -14, y1: 14, z0: 12, z1: 12 + egressH, accent: true },
    ],
    conduits: [
      [{ x: -56, y: -8, z: 12 }, { x: -24, y: -8, z: 12 }],
      [{ x: 24, y: -8, z: 12 }, { x: 56, y: -8, z: 12 }],
    ],
  };
}

function getBounds(item) {
  if (item.kind === 'cylinder') {
    return {
      x0: item.cx - item.r,
      x1: item.cx + item.r,
      y0: item.cy - item.r,
      y1: item.cy + item.r,
      z0: item.z0,
      z1: item.z1,
    };
  }
  if (item.kind === 'conduit') {
    let x0 = Infinity;
    let x1 = -Infinity;
    let y0 = Infinity;
    let y1 = -Infinity;
    let z0 = Infinity;
    let z1 = -Infinity;
    for (const p of item.points) {
      if (p.x < x0) x0 = p.x;
      if (p.x > x1) x1 = p.x;
      if (p.y < y0) y0 = p.y;
      if (p.y > y1) y1 = p.y;
      if (p.z < z0) z0 = p.z;
      if (p.z > z1) z1 = p.z;
    }
    return { x0, x1, y0, y1, z0, z1 };
  }
  return {
    x0: item.x0,
    x1: item.x1,
    y0: item.y0,
    y1: item.y1,
    z0: item.z0,
    z1: item.z1,
  };
}

function depthKey(item) {
  const b = getBounds(item);
  return (b.x0 + b.x1) * 0.5 + (b.y0 + b.y1) * 0.5 + (b.z0 + b.z1) * 0.5;
}

/**
 * Isometric occlusion-aware topological sort (camera at +X, +Y, +Z):
 * Primitive A MUST be drawn before B whenever A lies strictly behind or beneath B
 * along any axis (x1 <= x0, y1 <= y0, or z1 <= z0), using centroid depth as tie-breaker.
 */
function sortIsometric(items) {
  const n = items.length;
  const bounds = items.map(getBounds);
  const depths = items.map(depthKey);
  const adj = Array.from({ length: n }, () => []);
  const indeg = new Array(n).fill(0);

  for (let i = 0; i < n; i += 1) {
    const a = bounds[i];
    for (let j = 0; j < n; j += 1) {
      if (i === j) continue;
      const b = bounds[j];
      const aBeforeB =
        (a.z1 <= b.z0 && a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1) ||
        (a.x1 <= b.x0 && a.y0 < b.y1 && b.y0 < a.y1) ||
        (a.y1 <= b.y0 && a.x0 < b.x1 && b.x0 < a.x1);
      const bBeforeA =
        (b.z1 <= a.z0 && a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1) ||
        (b.x1 <= a.x0 && a.y0 < b.y1 && b.y0 < a.y1) ||
        (b.y1 <= a.y0 && a.x0 < b.x1 && b.x0 < a.x1);
      if (aBeforeB && !bBeforeA) {
        adj[i].push(j);
        indeg[j] += 1;
      }
    }
  }

  const ready = [];
  for (let i = 0; i < n; i += 1) {
    if (indeg[i] === 0) ready.push(i);
  }
  const order = [];
  while (ready.length > 0) {
    ready.sort((i, j) => depths[i] - depths[j]);
    const u = ready.shift();
    order.push(items[u]);
    for (const v of adj[u]) {
      indeg[v] -= 1;
      if (indeg[v] === 0) ready.push(v);
    }
  }
  if (order.length < n) {
    const placed = new Set(order);
    const rest = items
      .filter((it) => !placed.has(it))
      .sort((a, b) => depthKey(a) - depthKey(b));
    order.push(...rest);
  }
  return order;
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(HELP);
    return;
  }

  const preset = strFlag(flags, 'preset', 'pipeline', ['pipeline', 'stack', 'manifold']);
  const load = Math.round(numFlag(flags, 'load', 68, 0, 100));
  const explode = numFlag(flags, 'explode', flags.exploded ? 1 : 0, 0, 1);
  const themeName = strFlag(flags, 'theme', 'obsidian', ['obsidian', 'blueprint', 'paper']);
  const xray = !flags['no-xray'];
  const animate = Boolean(flags.animate);
  const format = flags.json ? 'json' : strFlag(flags, 'format', 'svg', ['svg', 'json']);

  const theme = THEMES[themeName];
  const width = 640;
  const height = 320;
  const cx = 320;
  const cy = 196;
  const scale = 1.1;

  const scene = buildScene(preset, load, explode);
  const conduitItems = scene.conduits.map((points, idx) => ({
    kind: 'conduit',
    id: `conduit-${idx}`,
    points,
  }));
  const sorted = sortIsometric([...scene.primitives, ...conduitItems]);

  const bodyMarkup = sorted
    .map((item) => {
      if (item.kind === 'cylinder') {
        return renderCylinder(item, cx, cy, scale, theme, xray);
      }
      if (item.kind === 'conduit') {
        const pts2d = item.points.map((p) => project(p, cx, cy, scale));
        const d = pts2d
          .map((p, i) => `${i === 0 ? 'M' : 'L'} ${fmt(p.x)} ${fmt(p.y)}`)
          .join(' ');
        const anim = animate ? ` stroke-dasharray="6 8" class="iso-flow"` : '';
        return `  <path data-part="${item.id}" d="${d}" fill="none" stroke="${theme.accent}" stroke-width="1.6"${anim}/>`;
      }
      return renderBox(item, cx, cy, scale, theme, xray);
    })
    .join('\n');

  const styleTag = animate
    ? `  <style>
    .iso-flow { animation: iso-pulse ${fmt(1.6 - (load / 100) * 1.0)}s linear infinite; }
    @keyframes iso-pulse { from { stroke-dashoffset: 28; } to { stroke-dashoffset: 0; } }
    @media (prefers-reduced-motion: reduce) { .iso-flow { animation: none; } }
  </style>`
    : '';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" data-preset="${preset}" data-load="${load}" data-explode="${explode}">
  <defs>
    <pattern id="iso-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
      <line x1="0" y1="0" x2="0" y2="6" stroke="${theme.hatch}" stroke-width="1"/>
    </pattern>
  </defs>
${styleTag}
  <rect width="${width}" height="${height}" fill="${theme.bg}"/>
  <text x="20" y="24" fill="${theme.muted}" font-family="ui-monospace, monospace" font-size="11">ISO 30° · PLAIN SVG · PRESET=${preset.toUpperCase()} · LOAD=${load}%</text>
${bodyMarkup}
</svg>`;

  if (format === 'json') {
    console.log(JSON.stringify({
      spell: 'isometric-technical-drawing',
      preset,
      theme: themeName,
      load,
      explode,
      xray,
      animate,
      projection: {
        angleDeg: 30,
        yawDeg: 45,
        pitchDeg: Number((Math.atan(Math.SQRT1_2) * 180 / Math.PI).toFixed(3)),
        cos30: Number(COS30.toFixed(6)),
        sin30: SIN30,
        ellipseRatio: Number(ELLIPSE_RATIO.toFixed(6)),
      },
      primitiveOrder: sorted.map((p) => ({ id: p.id, kind: p.kind, depth: Number(depthKey(p).toFixed(2)) })),
      svg,
    }, null, 2));
    return;
  }

  console.log(svg);
}

main();
