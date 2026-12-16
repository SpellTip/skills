#!/usr/bin/env node
/**
 * SpellTip · Bitmask Autotiling (#135) 4-Bit (16-Tile) & 8-Bit Blob (47-Tile) LUT Generator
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

const HELP = `SpellTip Bitmask Autotiling — 4-Bit (16-Tile) & 8-Bit Blob (47-Tile) LUT Generator

Usage:
  node scripts/generate.mjs [--mode 8bit|4bit] [--engine ts|unity|godot] [--json]
`;

const BIT_N = 1 << 0;
const BIT_NE = 1 << 1;
const BIT_E = 1 << 2;
const BIT_SE = 1 << 3;
const BIT_S = 1 << 4;
const BIT_SW = 1 << 5;
const BIT_W = 1 << 6;
const BIT_NW = 1 << 7;

function buildLut(mode) {
  if (mode === '4bit') {
    const lut = Array.from({ length: 16 }, (_, m) => m);
    const validMasks = Array.from({ length: 16 }, (_, m) => m);
    return { lut, validMasks, canonicalTileCount: 16 };
  }
  const lut = new Array(256).fill(-1);
  const validMasks = [];
  let nextId = 0;
  for (let m = 0; m < 256; m++) {
    const okNE = !(m & BIT_NE) || Boolean((m & BIT_N) && (m & BIT_E));
    const okSE = !(m & BIT_SE) || Boolean((m & BIT_S) && (m & BIT_E));
    const okSW = !(m & BIT_SW) || Boolean((m & BIT_S) && (m & BIT_W));
    const okNW = !(m & BIT_NW) || Boolean((m & BIT_N) && (m & BIT_W));
    if (okNE && okSE && okSW && okNW) {
      lut[m] = nextId++;
      validMasks.push(m);
    }
  }
  return { lut, validMasks, canonicalTileCount: nextId };
}

function formatArrayRows(arr, perRow, indent) {
  const rows = [];
  for (let i = 0; i < arr.length; i += perRow) {
    rows.push(indent + arr.slice(i, i + perRow).map((v) => String(v).padStart(2, ' ')).join(', '));
  }
  return rows.join(',\n');
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(HELP);
    return;
  }

  const mode = strFlag(flags, 'mode', '8bit', ['4bit', '8bit']);
  const engine = strFlag(flags, 'engine', 'ts', ['ts', 'unity', 'godot']);
  const { lut, validMasks, canonicalTileCount } = buildLut(mode);
  const lutRows = formatArrayRows(lut, 16, '  ');
  const csLutRows = formatArrayRows(lut, 16, '        ');

  const snippets = mode === '4bit'
    ? {
        ts: `// TypeScript (Y-down) — 4-Bit Bitmask Autotiling (16 canonical tiles: N=1, E=2, S=4, W=8)
export const BIT_N = 1, BIT_E = 2, BIT_S = 4, BIT_W = 8;
export const TILE_4BIT_LUT: readonly number[] = [
${lutRows}
];

export function computeMask4(isSolid: (x: number, y: number) => boolean, x: number, y: number): number {
  let mask = 0;
  if (isSolid(x, y - 1)) mask |= BIT_N;
  if (isSolid(x + 1, y)) mask |= BIT_E;
  if (isSolid(x, y + 1)) mask |= BIT_S;
  if (isSolid(x - 1, y)) mask |= BIT_W;
  return mask;
}

export function updateCross4(
  isSolid: (x: number, y: number) => boolean,
  setSpriteId: (x: number, y: number, id: number) => void,
  cx: number,
  cy: number,
): void {
  const cells: readonly [number, number][] = [[0, 0], [0, -1], [1, 0], [0, 1], [-1, 0]];
  for (const [dx, dy] of cells) {
    const nx = cx + dx, ny = cy + dy;
    setSpriteId(nx, ny, isSolid(nx, ny) ? TILE_4BIT_LUT[computeMask4(isSolid, nx, ny)]! : -1);
  }
}`,
        unity: `// Unity C# (Y-up Tilemap) — 4-Bit Bitmask Autotiling (16 canonical tiles: N=1, E=2, S=4, W=8)
public static class BitmaskAutotile4
{
    public static readonly int[] TileLut = {
${csLutRows}
    };

    public static int ComputeMask(System.Func<int, int, bool> isSolid, int x, int y)
    {
        int mask = 0;
        if (isSolid(x, y + 1)) mask |= 1; // N (Y-up)
        if (isSolid(x + 1, y)) mask |= 2; // E
        if (isSolid(x, y - 1)) mask |= 4; // S (Y-up)
        if (isSolid(x - 1, y)) mask |= 8; // W
        return TileLut[mask];
    }
}`,
        godot: `# Godot 4 GDScript (Y-down TileMapLayer) — 4-Bit Bitmask Autotiling (16 tiles: N=1, E=2, S=4, W=8)
const TILE_4BIT_LUT: Array[int] = [
${lutRows}
]

func compute_tile_id_4bit(is_solid: Callable, x: int, y: int) -> int:
	var mask := 0
	if is_solid.call(x, y - 1): mask |= 1
	if is_solid.call(x + 1, y): mask |= 2
	if is_solid.call(x, y + 1): mask |= 4
	if is_solid.call(x - 1, y): mask |= 8
	return TILE_4BIT_LUT[mask]`,
      }
    : {
        ts: `// TypeScript (Y-down) — 8-Bit Corner-Gated Blob Autotiling (exact 47 canonical tiles, O(1) LUT)
export const BIT_N = 1, BIT_NE = 2, BIT_E = 4, BIT_SE = 8;
export const BIT_S = 16, BIT_SW = 32, BIT_W = 64, BIT_NW = 128;

// Maps any corner-gated 8-bit mask (0..255) -> dense canonical Blob ID (0..46), -1 for ungated masks
export const BLOB_47_LUT: readonly number[] = [
${lutRows}
];

export function computeBlobMask(isSolid: (x: number, y: number) => boolean, x: number, y: number): number {
  const n = isSolid(x, y - 1);
  const e = isSolid(x + 1, y);
  const s = isSolid(x, y + 1);
  const w = isSolid(x - 1, y);
  let mask = 0;
  if (n) mask |= BIT_N;
  if (e) mask |= BIT_E;
  if (s) mask |= BIT_S;
  if (w) mask |= BIT_W;
  if (n && e && isSolid(x + 1, y - 1)) mask |= BIT_NE;
  if (s && e && isSolid(x + 1, y + 1)) mask |= BIT_SE;
  if (s && w && isSolid(x - 1, y + 1)) mask |= BIT_SW;
  if (n && w && isSolid(x - 1, y - 1)) mask |= BIT_NW;
  return mask;
}

export function getBlobTileId(isSolid: (x: number, y: number) => boolean, x: number, y: number): number {
  return BLOB_47_LUT[computeBlobMask(isSolid, x, y)] ?? 0;
}

export function updateNeighborhood3x3(
  isSolid: (x: number, y: number) => boolean,
  setSpriteId: (x: number, y: number, id: number) => void,
  cx: number,
  cy: number,
): void {
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const nx = cx + dx, ny = cy + dy;
      setSpriteId(nx, ny, isSolid(nx, ny) ? getBlobTileId(isSolid, nx, ny) : -1);
    }
  }
}`,
        unity: `// Unity C# (Y-up Tilemap) — 8-Bit Corner-Gated Blob Autotiling (exact 47 canonical tiles, O(1) LUT)
public static class BlobAutotile47
{
    public static readonly int[] Blob47Lut = {
${csLutRows}
    };

    public static int ComputeBlobTileId(System.Func<int, int, bool> isSolid, int x, int y)
    {
        bool n = isSolid(x, y + 1); // Y-up in Unity Tilemap
        bool e = isSolid(x + 1, y);
        bool s = isSolid(x, y - 1);
        bool w = isSolid(x - 1, y);
        int mask = 0;
        if (n) mask |= 1;
        if (e) mask |= 4;
        if (s) mask |= 16;
        if (w) mask |= 64;
        if (n && e && isSolid(x + 1, y + 1)) mask |= 2;
        if (s && e && isSolid(x + 1, y - 1)) mask |= 8;
        if (s && w && isSolid(x - 1, y - 1)) mask |= 32;
        if (n && w && isSolid(x - 1, y + 1)) mask |= 128;
        return Blob47Lut[mask];
    }

    public static void UpdateNeighborhood3x3(
        System.Func<int, int, bool> isSolid,
        System.Action<int, int, int> setTileId,
        int cx,
        int cy)
    {
        for (int dy = -1; dy <= 1; dy++)
            for (int dx = -1; dx <= 1; dx++)
            {
                int nx = cx + dx, ny = cy + dy;
                setTileId(nx, ny, isSolid(nx, ny) ? ComputeBlobTileId(isSolid, nx, ny) : -1);
            }
    }
}`,
        godot: `# Godot 4 GDScript (Y-down TileMapLayer) — 8-Bit Corner-Gated Blob Autotiling (47 tiles, O(1) LUT)
const BLOB_47_LUT: Array[int] = [
${lutRows}
]

func compute_blob_tile_id(is_solid: Callable, x: int, y: int) -> int:
	var n: bool = is_solid.call(x, y - 1)
	var e: bool = is_solid.call(x + 1, y)
	var s: bool = is_solid.call(x, y + 1)
	var w: bool = is_solid.call(x - 1, y)
	var mask := 0
	if n: mask |= 1
	if e: mask |= 4
	if s: mask |= 16
	if w: mask |= 64
	if n and e and is_solid.call(x + 1, y - 1): mask |= 2
	if s and e and is_solid.call(x + 1, y + 1): mask |= 8
	if s and w and is_solid.call(x - 1, y + 1): mask |= 32
	if n and w and is_solid.call(x - 1, y - 1): mask |= 128
	return BLOB_47_LUT[mask]

func update_neighborhood_3x3(is_solid: Callable, set_tile_id: Callable, cx: int, cy: int) -> void:
	for dy in range(-1, 2):
		for dx in range(-1, 2):
			var nx := cx + dx
			var ny := cy + dy
			set_tile_id.call(nx, ny, compute_blob_tile_id(is_solid, nx, ny) if is_solid.call(nx, ny) else -1)`,
      };

  if (flags.json) {
    console.log(JSON.stringify({
      spell: 'bitmask-autotiling',
      mode,
      canonicalTileCount,
      lutLength: lut.length,
      validMasks,
      lut,
      engine,
      code: snippets[engine],
    }, null, 2));
    return;
  }
  console.log(snippets[engine]);
}

main();
