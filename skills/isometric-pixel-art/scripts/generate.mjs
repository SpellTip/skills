#!/usr/bin/env node
/**
 * SpellTip · Isometric Pixel Art (#141)
 * 2:1 Dimetric Geometry Auditor, Painter's Sort & Engine Exporter CLI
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

const HELP = `SpellTip Isometric Pixel Art — 2:1 Dimetric Auditor & Exporter

Usage:
  node scripts/generate.mjs [options]

Options:
  --tile-width <px>    Logical tile width (multiple of 4, default: 24)
  --elev-height <px>   Logical cube vertical step in px (default: 10)
  --preset <name>      Diorama preset: keep | bridge | shrine (default: keep)
  --format <fmt>       Output: report | ts | unity | godot | svg (default: report)
  --json               Emit machine-readable JSON audit & payload
  --help               Show this help
`;

const PRESETS = {
  keep: [
    [3, 2, 1, 1, 1, 0],
    [2, 1, 1, 1, 1, 0],
    [1, 1, 1, 2, 1, 1],
    [1, 1, 1, 1, 2, 1],
    [1, 2, 1, 1, 1, 1],
    [0, 1, 1, 1, 1, 0],
  ],
  bridge: [
    [1, 1, 0, 0, 1, 2],
    [2, 1, 0, 0, 1, 1],
    [1, 1, 1, 1, 1, 1],
    [1, 2, 1, 1, 2, 1],
    [1, 1, 0, 0, 1, 1],
    [1, 1, 0, 0, 2, 1],
  ],
  shrine: [
    [0, 1, 1, 1, 1, 0],
    [1, 1, 2, 2, 1, 1],
    [1, 2, 3, 2, 1, 1],
    [1, 2, 2, 2, 1, 1],
    [1, 1, 1, 1, 2, 1],
    [0, 1, 1, 1, 1, 0],
  ],
};

function auditSlopeRuns(halfW, slope) {
  const runs = [];
  let prevY = 0;
  let runLen = 0;
  for (let x = 0; x < halfW; x++) {
    const y = Math.floor(x * slope);
    if (y !== prevY) {
      runs.push(runLen);
      runLen = 1;
      prevY = y;
    } else {
      runLen++;
    }
  }
  if (runLen > 0) runs.push(runLen);
  let jaggyTransitions = 0;
  for (let i = 1; i < runs.length; i++) {
    if (runs[i] !== runs[i - 1]) jaggyTransitions++;
  }
  return { runs, jaggyTransitions };
}

function buildGeometry(rawTileW, elevH) {
  const tileW = Math.max(8, Math.round(rawTileW / 4) * 4);
  const tileH = tileW / 2;
  const halfW = tileW / 2;
  const halfH = tileH / 2;
  const rowHalfSpans = [];
  for (let r = 0; r < halfH; r++) rowHalfSpans.push(2 * r + 1);
  for (let r = halfH - 1; r >= 0; r--) rowHalfSpans.push(2 * r + 1);
  const diamondPixels = rowHalfSpans.reduce((acc, hs) => acc + hs * 2, 0);
  const latticeDet = halfW * halfH * 2;
  return {
    tileW,
    tileH,
    halfW,
    halfH,
    elevH,
    angleDeg: Number(((Math.atan(0.5) * 180) / Math.PI).toFixed(3)),
    rowHalfSpans,
    diamondPixels,
    latticeDet,
    isAirtightTessellation: diamondPixels === latticeDet,
  };
}

function buildSortedQueue(grid) {
  const items = [];
  for (let ty = 0; ty < grid.length; ty++) {
    for (let tx = 0; tx < grid[ty].length; tx++) {
      const h = grid[ty][tx];
      if (h <= 0) {
        items.push({ type: 'water', tx, ty, tz: 0, depthKey: (tx + ty) * 64 });
      } else {
        for (let tz = 1; tz <= h; tz++) {
          items.push({
            type: 'block',
            tx,
            ty,
            tz,
            depthKey: (tx + ty) * 64 + tz * 4,
          });
        }
      }
    }
  }
  items.sort((a, b) => a.depthKey - b.depthKey);
  return items;
}

function buildSvg(grid, geom) {
  const { halfW, halfH, elevH, rowHalfSpans } = geom;
  const size = grid.length;
  const padX = halfW * size + halfW + 8;
  const queue = buildSortedQueue(grid);

  let minRawY = Infinity;
  let maxRawY = -Infinity;
  for (const item of queue) {
    const rawTop = (item.tx + item.ty) * halfH - item.tz * elevH;
    const rawBottom =
      rawTop + rowHalfSpans.length + (item.type === 'block' ? elevH : 0);
    if (rawTop < minRawY) minRawY = rawTop;
    if (rawBottom > maxRawY) maxRawY = rawBottom;
  }
  const margin = 12;
  const padY = Math.max(margin, Math.ceil(-minRawY + margin));
  const svgW = padX * 2;
  const svgH = Math.ceil(padY + maxRawY + margin);
  const rects = [];

  for (const item of queue) {
    const ox = Math.round(padX + (item.tx - item.ty) * halfW);
    const oy = Math.round(padY + (item.tx + item.ty) * halfH - item.tz * elevH);
    if (item.type === 'water') {
      for (let r = 0; r < rowHalfSpans.length; r++) {
        const hs = rowHalfSpans[r];
        rects.push(`<rect x="${ox - hs}" y="${oy + r}" width="${hs * 2}" height="1" fill="#262929"/>`);
      }
      continue;
    }
    // Top face
    for (let r = 0; r < rowHalfSpans.length; r++) {
      const hs = rowHalfSpans[r];
      const fill = r === 0 || r === rowHalfSpans.length - 1 ? '#10100F' : '#E6E2D3';
      rects.push(`<rect x="${ox - hs}" y="${oy + r}" width="${hs * 2}" height="1" fill="${fill}"/>`);
    }
    // Left & right walls column-by-column along exact 2:1 staircase
    for (let dx = -(halfW - 1); dx <= halfW - 2; dx++) {
      const dist = dx < 0 ? -1 - dx : dx;
      const startY = oy + (rowHalfSpans.length - 1 - Math.floor((dist + 1) / 2)) + 1;
      const fill =
        dx === -1 ? '#F2EEE0' : dx < 0 ? '#8C877A' : dx === 0 ? '#37352F' : '#403E38';
      rects.push(`<rect x="${ox + dx}" y="${startY}" width="1" height="${elevH}" fill="${fill}"/>`);
    }
  }

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${svgW} ${svgH}" width="${svgW * 2}" height="${svgH * 2}" shape-rendering="crispEdges" style="image-rendering:pixelated;background:#10100F">`,
    ...rects,
    '</svg>',
  ].join('\n');
}

function buildSnippets(geom) {
  const { tileW, tileH, halfW, halfH, elevH } = geom;
  return {
    ts: `// TypeScript / Canvas 2D — Exact 2:1 Dimetric Projection, Picking & Painter's Sort
export const ISO_TILE_W = ${tileW};
export const ISO_TILE_H = ${tileH}; // strict 2:1 (arctan(0.5) ≈ 26.565deg)
export const ISO_HALF_W = ${halfW};
export const ISO_HALF_H = ${halfH};
export const ISO_ELEV_H = ${elevH};

export function tileToScreen(tx: number, ty: number, tz: number, originX: number, originY: number) {
  return {
    sx: Math.round(originX + (tx - ty) * ISO_HALF_W),
    sy: Math.round(originY + (tx + ty) * ISO_HALF_H - tz * ISO_ELEV_H),
  };
}

export function screenToTile(px: number, py: number, originX: number, originY: number, z = 0) {
  const dx = px - originX;
  const dy = py - (originY - z * ISO_ELEV_H);
  return {
    tx: Math.floor((dx / ISO_HALF_W + dy / ISO_HALF_H) * 0.5),
    ty: Math.floor((dy / ISO_HALF_H - dx / ISO_HALF_W) * 0.5),
  };
}

export function painterSortKey(tx: number, ty: number, tz: number, subOrder = 0): number {
  return (tx + ty) * 64 + tz * 4 + subOrder;
}
`,
    unity: `// Unity C# — 2:1 Isometric Pixel Tile Projection, Picking & SortingOrder
using UnityEngine;

public static class IsoPixelMath {
  public const float HalfW = ${halfW}f;
  public const float HalfH = ${halfH}f;
  public const float ElevH = ${elevH}f;

  public static Vector2 TileToScreen(int tx, int ty, int tz, Vector2 origin) => new Vector2(
    Mathf.Round(origin.x + (tx - ty) * HalfW),
    Mathf.Round(origin.y - (tx + ty) * HalfH + tz * ElevH)
  );

  public static Vector2Int ScreenToTile(Vector2 p, Vector2 origin, int tz = 0) {
    float dx = p.x - origin.x;
    float dy = (origin.y + tz * ElevH) - p.y;
    return new Vector2Int(
      Mathf.FloorToInt((dx / HalfW + dy / HalfH) * 0.5f),
      Mathf.FloorToInt((dy / HalfH - dx / HalfW) * 0.5f)
    );
  }

  public static int PainterSortingOrder(int tx, int ty, int tz, int subOrder = 0) =>
    (tx + ty) * 64 + tz * 4 + subOrder;
}
`,
    godot: `# Godot 4 GDScript — 2:1 Isometric Pixel Tile Projection, Picking & Z-Index
const ISO_HALF_W := ${halfW}.0
const ISO_HALF_H := ${halfH}.0
const ISO_ELEV_H := ${elevH}.0

static func tile_to_screen(tx: float, ty: float, tz: float, origin: Vector2) -> Vector2:
	return Vector2(
		roundf(origin.x + (tx - ty) * ISO_HALF_W),
		roundf(origin.y + (tx + ty) * ISO_HALF_H - tz * ISO_ELEV_H)
	)

static func screen_to_tile(p: Vector2, origin: Vector2, tz := 0.0) -> Vector2i:
	var dx := p.x - origin.x
	var dy := p.y - (origin.y - tz * ISO_ELEV_H)
	return Vector2i(
		floori((dx / ISO_HALF_W + dy / ISO_HALF_H) * 0.5),
		floori((dy / ISO_HALF_H - dx / ISO_HALF_W) * 0.5)
	)

static func painter_z_index(tx: int, ty: int, tz: int, sub := 0) -> int:
	return (tx + ty) * 64 + tz * 4 + sub
`,
  };
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(HELP);
    return;
  }

  const rawTileW = numFlag(flags, 'tile-width', 24, 8, 128);
  const elevH = Math.round(numFlag(flags, 'elev-height', 10, 4, 64));
  const preset = strFlag(flags, 'preset', 'keep', ['keep', 'bridge', 'shrine']);
  const format = strFlag(flags, 'format', 'report', ['report', 'ts', 'unity', 'godot', 'svg']);

  const geometry = buildGeometry(rawTileW, elevH);
  const grid = PRESETS[preset];
  const queue = buildSortedQueue(grid);
  const dimetricAudit = auditSlopeRuns(geometry.halfW, 0.5);
  const true30Audit = auditSlopeRuns(geometry.halfW, Math.tan(Math.PI / 6));
  const audit = {
    dimetricRuns: dimetricAudit.runs,
    dimetricJaggyTransitions: dimetricAudit.jaggyTransitions,
    true30Runs: true30Audit.runs,
    true30JaggyTransitions: true30Audit.jaggyTransitions,
    sortedPrimitives: queue.length,
  };
  const snippets = buildSnippets(geometry);

  if (flags.json) {
    console.log(
      JSON.stringify(
        {
          spell: 'isometric-pixel-art',
          preset,
          geometry,
          audit,
          format,
          ...(format === 'svg'
            ? { svgPreviewLines: buildSvg(grid, geometry).split('\n').slice(0, 12) }
            : format !== 'report'
              ? { code: snippets[format] }
              : {}),
        },
        null,
        2,
      ),
    );
    return;
  }

  if (format === 'svg') {
    console.log(buildSvg(grid, geometry));
    return;
  }

  if (format !== 'report') {
    console.log(snippets[format]);
    return;
  }

  console.log(`SpellTip · Isometric Pixel Art (#141) 2:1 Dimetric Audit`);
  console.log(`Tile: ${geometry.tileW}×${geometry.tileH}px (${geometry.angleDeg}°) | Elev: ${geometry.elevH}px | Preset: ${preset}`);
  console.log(`------------------------------------------------------------------`);
  console.log(`Airtight Diamond Tessellation : ${geometry.diamondPixels}/${geometry.latticeDet}px (${geometry.isAirtightTessellation ? 'PASS' : 'FAIL'})`);
  console.log(`BEFORE · True 30° Float Edge  : runs [${audit.true30Runs.join('-')}] (${audit.true30JaggyTransitions} jaggy transitions)`);
  console.log(`AFTER  · 2:1 Dimetric Edge    : runs [${audit.dimetricRuns.join('-')}] (${audit.dimetricJaggyTransitions} jaggy transitions)`);
  console.log(`Painter's Sort Queue          : ${audit.sortedPrimitives} primitives ordered by (tx + ty, tz)`);
}

main();
