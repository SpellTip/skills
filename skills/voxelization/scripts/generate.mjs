#!/usr/bin/env node
/**
 * SpellTip · Voxelization (#140)
 * 2D-Slice-Stack -> Single Baked 3D Voxel Mesh Generator & Benchmark CLI
 * (Also supports Wavefront .obj -> Watertight 3D Voxel Grid baking)
 */

import fs from 'node:fs';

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

const HELP = `SpellTip Voxelization — Bake 2D Stacked Slices into 1-Draw 3D Voxel Meshes

Usage:
  node scripts/generate.mjs [options]

Options:
  --preset <name>     coupe | keep | ship (default: coupe)
  --obj <path>        Optional Wavefront .obj mesh path (voxelize external mesh)
  --resolution <n>    Grid edge resolution for --obj (6..48, default: 16)
  --format <target>   report | ts | unity | godot | obj (default: report)
  --json              Output structured JSON metrics and generated payload
  --help              Show this help message
`;

class SliceVolume {
  constructor(sx, sz, sy) {
    this.sx = sx;
    this.sy = sy;
    this.sz = sz;
    this.grid = new Uint8Array(sx * sy * sz);
  }
  get(x, y, z) {
    if (x < 0 || x >= this.sx || y < 0 || y >= this.sy || z < 0 || z >= this.sz) return 0;
    return this.grid[(y * this.sz + z) * this.sx + x];
  }
  set(y, x, z, mat) {
    if (y < 0 || y >= this.sy || x < 0 || x >= this.sx || z < 0 || z >= this.sz) return;
    this.grid[(y * this.sz + z) * this.sx + x] = mat;
  }
  fillRect(y, x0, z0, x1, z1, mat) {
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) this.set(y, x, z, mat);
    }
  }
  fillRectSymZ(y, x0, z0, x1, z1, mat) {
    this.fillRect(y, x0, z0, x1, z1, mat);
    this.fillRect(y, x0, this.sz - 1 - z1, x1, this.sz - 1 - z0, mat);
  }
  fillChamferRect(y, x0, z0, x1, z1, chamfer, mat) {
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        const dx = Math.min(x - x0, x1 - x);
        const dz = Math.min(z - z0, z1 - z);
        if (dx + dz >= chamfer) this.set(y, x, z, mat);
      }
    }
  }
  fillDisk(y, cx, cz, r, mat) {
    const r2 = r * r;
    for (let z = 0; z < this.sz; z++) {
      for (let x = 0; x < this.sx; x++) {
        const dx = x - cx;
        const dz = z - cz;
        if (dx * dx + dz * dz <= r2) this.set(y, x, z, mat);
      }
    }
  }
}

function buildPresetVolume(preset) {
  if (preset === 'keep') {
    const b = new SliceVolume(20, 20, 14);
    const c = 9.5;
    b.fillDisk(0, c, c, 7.6, 3);
    b.fillDisk(0, c, c, 6.6, 4);
    b.fillRect(0, 16, 8, 17, 11, 8);
    b.fillDisk(1, c, c, 6.8, 4);
    b.fillDisk(1, c, c, 5.8, 5);
    b.fillRect(1, 14, 8, 15, 11, 9);
    for (let y = 2; y <= 6; y++) {
      b.fillDisk(y, c, c, 5.9, y % 2 === 0 ? 4 : 5);
      b.fillDisk(y, c, c, 4.6, 3);
      if (y <= 4) b.fillRect(y, 14, 8, 15, 11, 9);
    }
    b.fillDisk(7, c, c, 7.2, 8);
    b.fillDisk(7, c, c, 6.2, 6);
    b.fillDisk(8, c, c, 7.3, 6);
    b.fillDisk(8, c, c, 5.4, 4);
    for (let z = 0; z < 20; z++) {
      for (let x = 0; x < 20; x++) {
        const d = Math.hypot(x - c, z - c);
        if (d <= 7.3 && d >= 5.5) {
          const s = Math.floor(((Math.atan2(z - c, x - c) + Math.PI) / (Math.PI * 2)) * 16);
          if (s % 2 === 0) b.set(9, x, z, 7);
        }
      }
    }
    b.fillChamferRect(9, 7, 7, 12, 12, 1, 5);
    for (let y = 10; y <= 11; y++) {
      b.fillChamferRect(y, 7, 7, 12, 12, 1, 6);
      b.fillRect(y, 9, 7, 10, 12, 9);
      b.fillRect(y, 7, 9, 12, 10, 9);
    }
    b.fillRect(12, 8, 8, 11, 11, 7);
    b.fillRect(12, 9, 9, 10, 10, 9);
    b.fillRect(13, 9, 9, 10, 10, 9);
    return b;
  }

  if (preset === 'ship') {
    const b = new SliceVolume(26, 24, 12);
    const fillDelta = (y, minX, maxX, maxHalfSpan, mat) => {
      const cz = 11.5;
      for (let x = minX; x <= maxX; x++) {
        const t = (x - minX) / Math.max(1, maxX - minX);
        const span = Math.max(0.8, maxHalfSpan * (1 - t * 0.9));
        for (let z = 0; z < 24; z++) {
          if (Math.abs(z - cz) <= span) b.set(y, x, z, mat);
        }
      }
    };
    b.fillRect(0, 6, 10, 18, 13, 3);
    b.fillRect(1, 4, 9, 21, 14, 4);
    fillDelta(2, 3, 24, 10.4, 5);
    fillDelta(2, 5, 22, 8.6, 6);
    b.fillRectSymZ(2, 4, 2, 12, 3, 8);
    b.fillRectSymZ(2, 2, 8, 3, 10, 10);
    fillDelta(3, 4, 24, 8.6, 6);
    fillDelta(4, 5, 24, 5.2, 6);
    b.fillRect(5, 4, 9, 19, 14, 6);
    b.fillRect(5, 11, 10, 18, 13, 2);
    b.fillRect(6, 3, 10, 18, 13, 5);
    b.fillRect(6, 12, 11, 16, 12, 9);
    b.fillRect(7, 12, 11, 15, 12, 9);
    b.fillRect(7, 3, 11, 10, 12, 6);
    b.fillRect(8, 2, 11, 8, 12, 6);
    b.fillRect(9, 2, 11, 7, 12, 6);
    b.fillRect(10, 1, 11, 5, 12, 7);
    b.fillRect(11, 1, 11, 4, 12, 9);
    return b;
  }

  // Default: coupe (28×12×16 GT sports car)
  const b = new SliceVolume(28, 16, 12);
  b.fillRectSymZ(0, 5, 1, 8, 2, 1);
  b.fillRectSymZ(0, 19, 1, 22, 2, 1);
  b.fillRect(1, 5, 4, 22, 11, 1);
  b.fillRectSymZ(1, 4, 1, 9, 3, 1);
  b.fillRectSymZ(1, 18, 1, 23, 3, 1);
  b.fillChamferRect(2, 2, 2, 26, 13, 1, 3);
  b.fillRectSymZ(2, 5, 1, 8, 2, 1);
  b.fillRectSymZ(2, 19, 1, 22, 2, 1);
  b.fillChamferRect(3, 1, 1, 26, 14, 1, 4);
  b.fillRect(3, 3, 3, 24, 12, 3);
  b.fillChamferRect(4, 1, 1, 26, 14, 1, 5);
  b.fillChamferRect(4, 2, 2, 25, 13, 1, 6);
  b.fillRectSymZ(4, 25, 2, 26, 4, 9);
  b.fillRectSymZ(4, 1, 2, 1, 4, 10);
  b.fillChamferRect(5, 1, 2, 26, 13, 1, 6);
  b.fillRect(5, 19, 7, 26, 8, 8);
  b.fillChamferRect(6, 2, 2, 23, 13, 1, 6);
  b.fillRect(6, 16, 3, 18, 12, 2);
  b.fillRectSymZ(6, 2, 4, 3, 5, 3);
  b.fillChamferRect(7, 6, 3, 18, 12, 1, 2);
  b.fillRectSymZ(7, 2, 4, 3, 5, 3);
  b.fillChamferRect(8, 7, 3, 16, 12, 1, 2);
  b.fillRectSymZ(8, 2, 4, 3, 5, 3);
  b.fillChamferRect(9, 8, 4, 15, 11, 1, 2);
  b.fillRect(9, 9, 5, 14, 10, 6);
  b.fillRectSymZ(9, 1, 4, 3, 5, 3);
  b.fillChamferRect(10, 8, 4, 14, 11, 1, 6);
  b.fillRect(10, 1, 2, 3, 13, 6);
  b.fillRect(11, 9, 5, 13, 10, 7);
  b.fillRectSymZ(11, 1, 2, 2, 3, 9);
  return b;
}

// Conservative 13-axis SAT + per-part 2.5D XOR solid voxelizer for external .obj files
function triangleIntersectsAABB(a, b, c, cx, cy, cz, h) {
  const v0x = a[0] - cx, v0y = a[1] - cy, v0z = a[2] - cz;
  const v1x = b[0] - cx, v1y = b[1] - cy, v1z = b[2] - cz;
  const v2x = c[0] - cx, v2y = c[1] - cy, v2z = c[2] - cz;
  if (Math.min(v0x, v1x, v2x) > h || Math.max(v0x, v1x, v2x) < -h) return false;
  if (Math.min(v0y, v1y, v2y) > h || Math.max(v0y, v1y, v2y) < -h) return false;
  if (Math.min(v0z, v1z, v2z) > h || Math.max(v0z, v1z, v2z) < -h) return false;
  const e0x = v1x - v0x, e0y = v1y - v0y, e0z = v1z - v0z;
  const e1x = v2x - v1x, e1y = v2y - v1y, e1z = v2z - v1z;
  const e2x = v0x - v2x, e2y = v0y - v2y, e2z = v0z - v2z;
  const nx = e0y * e1z - e0z * e1y, ny = e0z * e1x - e0x * e1z, nz = e0x * e1y - e0y * e1x;
  if (Math.abs(nx * v0x + ny * v0y + nz * v0z) > h * (Math.abs(nx) + Math.abs(ny) + Math.abs(nz))) return false;
  const ax = (ea, eb, a0, b0, a1, b1) => {
    const p0 = ea * a0 - eb * b0, p1 = ea * a1 - eb * b1, r = h * (Math.abs(ea) + Math.abs(eb));
    return !(Math.min(p0, p1) > r || Math.max(p0, p1) < -r);
  };
  const ay = (ea, eb, a0, b0, a1, b1) => {
    const p0 = -ea * a0 + eb * b0, p1 = -ea * a1 + eb * b1, r = h * (Math.abs(ea) + Math.abs(eb));
    return !(Math.min(p0, p1) > r || Math.max(p0, p1) < -r);
  };
  return ax(e0z, e0y, v0y, v0z, v2y, v2z) && ay(e0z, e0x, v0x, v0z, v2x, v2z) && ax(e0y, e0x, v1x, v1y, v2x, v2y)
      && ax(e1z, e1y, v0y, v0z, v2y, v2z) && ay(e1z, e1x, v0x, v0z, v2x, v2z) && ax(e1y, e1x, v0x, v0y, v1x, v1y)
      && ax(e2z, e2y, v0y, v0z, v1y, v1z) && ay(e2z, e2x, v0x, v0z, v1x, v1z) && ax(e2y, e2x, v1x, v1y, v2x, v2y);
}

function voxelizeObjFile(objPath, res) {
  const raw = fs.readFileSync(objPath, 'utf8');
  const verts = [];
  const groups = new Map();
  let curGroup = 'default';
  for (const line of raw.split(/\r?\n/)) {
    const s = line.trim();
    if (!s || s.startsWith('#')) continue;
    if (s.startsWith('o ') || s.startsWith('g ')) {
      curGroup = s.slice(2).trim() || curGroup;
    } else if (s.startsWith('v ')) {
      const p = s.split(/\s+/);
      verts.push([Number(p[1]), Number(p[2]), Number(p[3])]);
    } else if (s.startsWith('f ')) {
      const idx = s.split(/\s+/).slice(1).map((t) => {
        const i = parseInt(t.split('/')[0], 10);
        return i < 0 ? verts.length + i : i - 1;
      });
      if (!groups.has(curGroup)) groups.set(curGroup, []);
      const list = groups.get(curGroup);
      for (let i = 1; i + 1 < idx.length; i++) list.push([idx[0], idx[i], idx[i + 1]]);
    }
  }
  if (!verts.length) throw new Error(`No vertices in OBJ: ${objPath}`);
  let minX = Infinity, minY = Infinity, minZ = Infinity, maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const v of verts) {
    if (v[0] < minX) minX = v[0]; if (v[1] < minY) minY = v[1]; if (v[2] < minZ) minZ = v[2];
    if (v[0] > maxX) maxX = v[0]; if (v[1] > maxY) maxY = v[1]; if (v[2] > maxZ) maxZ = v[2];
  }
  const span = Math.max(maxX - minX, maxY - minY, maxZ - minZ, 1e-6);
  const scale = (res - 2) / span;
  const cx = (minX + maxX) * 0.5, cy = (minY + maxY) * 0.5, cz = (minZ + maxZ) * 0.5;
  const norm = verts.map((v) => [(v[0] - cx) * scale + res * 0.5, (v[1] - cy) * scale + res * 0.5, (v[2] - cz) * scale + res * 0.5]);

  const vol = new SliceVolume(res, res, res);
  const eps = 1e-5;
  const half = 0.5 + eps;

  // Split disconnected components per group so overlapping closed sub-parts union cleanly
  const parent = new Int32Array(norm.length);
  for (let i = 0; i < parent.length; i++) parent[i] = i;
  const find = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
  const union = (a, b) => { const ra = find(a), rb = find(b); if (ra !== rb) parent[ra] = rb; };

  const parts = [];
  for (const tris of groups.values()) {
    for (const [i0, i1, i2] of tris) { union(i0, i1); union(i1, i2); }
    const comp = new Map();
    for (const tri of tris) {
      const r = find(tri[0]);
      if (!comp.has(r)) comp.set(r, []);
      comp.get(r).push([norm[tri[0]], norm[tri[1]], norm[tri[2]]]);
    }
    for (const p of comp.values()) parts.push(p);
  }

  for (const part of parts) {
    // 1. Symmetric padded AABB bounds + 13-axis SAT shell
    for (const [a, b, c] of part) {
      const x0 = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]) - 1 - eps));
      const x1 = Math.min(res - 1, Math.floor(Math.max(a[0], b[0], c[0]) + eps));
      const y0 = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]) - 1 - eps));
      const y1 = Math.min(res - 1, Math.floor(Math.max(a[1], b[1], c[1]) + eps));
      const z0 = Math.max(0, Math.ceil(Math.min(a[2], b[2], c[2]) - 1 - eps));
      const z1 = Math.min(res - 1, Math.floor(Math.max(a[2], b[2], c[2]) + eps));
      for (let y = y0; y <= y1; y++) {
        for (let z = z0; z <= z1; z++) {
          for (let x = x0; x <= x1; x++) {
            if (triangleIntersectsAABB(a, b, c, x + 0.5, y + 0.5, z + 0.5, half)) vol.set(y, x, z, 6);
          }
        }
      }
    }
    // 2. Per-part 2.5D ray-parity XOR interior fill along +Z
    const parity = new Uint8Array(res * res * res);
    for (const [a, b, c] of part) {
      const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0])));
      const x1 = Math.min(res - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
      const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1])));
      const y1 = Math.min(res - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
      const denom = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
      if (Math.abs(denom) < 1e-9) continue;
      for (let y = y0; y <= y1; y++) {
        const py = y + 0.5 + 1.73205e-4;
        for (let x = x0; x <= x1; x++) {
          const px = x + 0.5 + 1.41421e-4;
          const u = ((b[1] - c[1]) * (px - c[0]) + (c[0] - b[0]) * (py - c[1])) / denom;
          const v = ((c[1] - a[1]) * (px - c[0]) + (a[0] - c[0]) * (py - c[1])) / denom;
          const w = 1 - u - v;
          if (u >= 0 && v >= 0 && w >= 0) {
            const hz = u * a[2] + v * b[2] + w * c[2];
            const startZ = Math.max(0, Math.ceil(hz - 0.5));
            for (let z = startZ; z < res; z++) parity[(y * res + z) * res + x] ^= 1;
          }
        }
      }
    }
    for (let y = 0; y < res; y++) {
      for (let z = 0; z < res; z++) {
        for (let x = 0; x < res; x++) {
          if (parity[(y * res + z) * res + x] && vol.get(x, y, z) === 0) vol.set(y, x, z, 4);
        }
      }
    }
  }
  return vol;
}

function bakeAndAnalyze(vol) {
  const { sx, sy, sz } = vol;
  const footprint = new Uint8Array(sx * sz);
  const faces = [];
  let totalVoxels = 0;
  let hiddenInteriorVoxels = 0;

  for (let y = 0; y < sy; y++) {
    for (let z = 0; z < sz; z++) {
      for (let x = 0; x < sx; x++) {
        const mat = vol.get(x, y, z);
        if (!mat) continue;
        totalVoxels++;
        footprint[z * sx + x] = 1;
        let exposed = 0;
        const dirs = [
          [1, 0, 0], [-1, 0, 0],
          [0, 1, 0], [0, -1, 0],
          [0, 0, 1], [0, 0, -1],
        ];
        for (const [dx, dy, dz] of dirs) {
          if (vol.get(x + dx, y + dy, z + dz) === 0) {
            exposed++;
            faces.push({ x, y, z, dx, dy, dz, mat });
          }
        }
        if (exposed === 0) hiddenInteriorVoxels++;
      }
    }
  }

  let footprintCols = 0;
  for (let i = 0; i < footprint.length; i++) if (footprint[i]) footprintCols++;

  // Exact 6-axis greedy-merged quad count
  const dims = [sx, sy, sz];
  let greedyQuads = 0;
  for (let d = 0; d < 3; d++) {
    const u = (d + 1) % 3, v = (d + 2) % 3;
    const uDim = dims[u], vDim = dims[v];
    const x = [0, 0, 0], q = [0, 0, 0];
    q[d] = 1;
    const mask = new Int16Array(uDim * vDim);
    for (x[d] = -1; x[d] < dims[d]; x[d]++) {
      let n = 0;
      for (x[v] = 0; x[v] < vDim; x[v]++) {
        for (x[u] = 0; x[u] < uDim; x[u]++) {
          const a = x[d] >= 0 ? vol.get(x[0], x[1], x[2]) : 0;
          const b = x[d] < dims[d] - 1 ? vol.get(x[0] + q[0], x[1] + q[1], x[2] + q[2]) : 0;
          mask[n++] = (a !== 0) === (b !== 0) ? 0 : (a !== 0 ? a : -b);
        }
      }
      let idx = 0;
      for (let j = 0; j < vDim; j++) {
        for (let i = 0; i < uDim; ) {
          const c = mask[idx];
          if (c !== 0) {
            let w = 1; while (i + w < uDim && mask[idx + w] === c) w++;
            let h = 1;
            outer: for (; j + h < vDim; h++) {
              for (let k = 0; k < w; k++) if (mask[idx + h * uDim + k] !== c) break outer;
            }
            greedyQuads++;
            for (let l = 0; l < h; l++) for (let k = 0; k < w; k++) mask[idx + l * uDim + k] = 0;
            i += w; idx += w;
          } else { i++; idx++; }
        }
      }
    }
  }

  const rawCubeFaces = totalVoxels * 6;
  const exposedFaces = faces.length;
  const sliceDraws = sy;
  const bakedDraws = 1;
  return {
    faces,
    metrics: {
      dimensions: { x: sx, y: sy, z: sz },
      sliceDraws,
      bakedDraws,
      drawReductionPct: Math.round((1 - bakedDraws / Math.max(1, sliceDraws)) * 100),
      stackOverdrawRatio: Number((totalVoxels / Math.max(1, footprintCols)).toFixed(1)),
      bakedOverdrawRatio: 1.0,
      totalVoxels,
      hiddenInteriorVoxels,
      rawCubeFaces,
      exposedFaces,
      hiddenFaceCulledPct: rawCubeFaces > 0 ? Math.round((1 - exposedFaces / rawCubeFaces) * 100) : 0,
      greedyBakedQuads: greedyQuads,
      bakedTriangles: exposedFaces * 2,
      greedyTriangles: greedyQuads * 2,
    },
  };
}

function buildObjMesh(faces) {
  const lines = ['# SpellTip Baked 3D Voxel Mesh (6-Neighbor Hidden-Face Culled)'];
  let vIdx = 1;
  const quads = {
    '1,0,0':  [[1,0,0],[1,1,0],[1,1,1],[1,0,1]],
    '-1,0,0': [[0,0,0],[0,0,1],[0,1,1],[0,1,0]],
    '0,1,0':  [[0,1,0],[0,1,1],[1,1,1],[1,1,0]],
    '0,-1,0': [[0,0,0],[1,0,0],[1,0,1],[0,0,1]],
    '0,0,1':  [[0,0,1],[1,0,1],[1,1,1],[0,1,1]],
    '0,0,-1': [[0,0,0],[0,1,0],[1,1,0],[1,0,0]],
  };
  for (const f of faces) {
    const corners = quads[`${f.dx},${f.dy},${f.dz}`];
    for (const [cx, cy, cz] of corners) lines.push(`v ${f.x + cx} ${f.y + cy} ${f.z + cz}`);
    lines.push(`f ${vIdx} ${vIdx + 1} ${vIdx + 2} ${vIdx + 3}`);
    vIdx += 4;
  }
  return lines.join('\n');
}

function buildSnippets(m) {
  return {
    ts: `// TypeScript / Three.js — Bake 2D Slice Stack (${m.sliceDraws} draws) -> 1 Baked 3D Voxel Mesh (-${m.drawReductionPct}% draws)
export function bakeSlicesToVoxelMesh(slices: Uint8Array[], sx: number, sz: number) {
  const sy = slices.length;
  const get = (x: number, y: number, z: number) =>
    x < 0 || x >= sx || y < 0 || y >= sy || z < 0 || z >= sz ? 0 : slices[y][z * sx + x];
  const positions: number[] = [];
  const normals: number[] = [];
  const materials: number[] = [];
  const dirs = [
    { d: [1,0,0],  c: [[1,0,0],[1,1,0],[1,1,1],[1,0,1]] },
    { d: [-1,0,0], c: [[0,0,0],[0,0,1],[0,1,1],[0,1,0]] },
    { d: [0,1,0],  c: [[0,1,0],[0,1,1],[1,1,1],[1,1,0]] },
    { d: [0,-1,0], c: [[0,0,0],[1,0,0],[1,0,1],[0,0,1]] },
    { d: [0,0,1],  c: [[0,0,1],[1,0,1],[1,1,1],[0,1,1]] },
    { d: [0,0,-1], c: [[0,0,0],[0,1,0],[1,1,0],[1,0,0]] },
  ];
  for (let y = 0; y < sy; y++) {
    for (let z = 0; z < sz; z++) {
      for (let x = 0; x < sx; x++) {
        const mat = get(x, y, z);
        if (!mat) continue;
        for (const { d, c } of dirs) {
          if (get(x + d[0], y + d[1], z + d[2]) !== 0) continue; // 6-neighbor interior face culling
          for (const tri of [[0,1,2],[0,2,3]]) {
            for (const vi of tri) {
              positions.push(x + c[vi][0], y + c[vi][1], z + c[vi][2]);
              normals.push(d[0], d[1], d[2]);
              materials.push(mat);
            }
          }
        }
      }
    }
  }
  return { positions: new Float32Array(positions), normals: new Float32Array(normals), materials };
}`,
    unity: `// Unity C# — Bake 2D Texture2D Slice Strip -> 1 Static 3D Voxel Mesh (1 Draw Call)
using System.Collections.Generic;
using UnityEngine;

public static class VoxelSliceBaker {
  static readonly Vector3Int[] Dirs = {
    Vector3Int.right, Vector3Int.left, Vector3Int.up, Vector3Int.down, Vector3Int.forward, Vector3Int.back
  };
  public static Mesh BakeSlices(Color32[][,] slices, int sx, int sz) {
    int sy = slices.Length;
    var verts = new List<Vector3>(); var norms = new List<Vector3>();
    var cols = new List<Color32>(); var tris = new List<int>();
    bool Solid(int x, int y, int z) =>
      x >= 0 && x < sx && y >= 0 && y < sy && z >= 0 && z < sz && slices[y][x, z].a > 127;
    for (int y = 0; y < sy; y++)
      for (int z = 0; z < sz; z++)
        for (int x = 0; x < sx; x++) {
          if (!Solid(x, y, z)) continue;
          var c = slices[y][x, z];
          foreach (var d in Dirs) {
            if (Solid(x + d.x, y + d.y, z + d.z)) continue; // Cull hidden interior faces
            EmitQuad(verts, norms, cols, tris, new Vector3(x, y, z), d, c);
          }
        }
    var mesh = new Mesh { name = "BakedVoxelMesh" };
    mesh.SetVertices(verts); mesh.SetNormals(norms); mesh.SetColors(cols); mesh.SetTriangles(tris, 0);
    return mesh;
  }
  static void EmitQuad(List<Vector3> v, List<Vector3> n, List<Color32> c, List<int> t, Vector3 p, Vector3Int d, Color32 col) {
    int i = v.Count;
    Vector3 a = d.x != 0 ? Vector3.up : Vector3.right;
    Vector3 b = Vector3.Cross(d, a);
    Vector3 o = p + new Vector3(0.5f, 0.5f, 0.5f) + (Vector3)d * 0.5f;
    v.Add(o - a*0.5f - b*0.5f); v.Add(o + a*0.5f - b*0.5f); v.Add(o + a*0.5f + b*0.5f); v.Add(o - a*0.5f + b*0.5f);
    for (int k = 0; k < 4; k++) { n.Add(d); c.Add(col); }
    t.Add(i); t.Add(i+1); t.Add(i+2); t.Add(i); t.Add(i+2); t.Add(i+3);
  }
}`,
    godot: `# Godot 4 GDScript — Bake 2D Slice Stack -> 1 ArrayMesh (1 Draw Call, Zero Tilt Gaps)
static func bake_slices_to_voxel_mesh(slices: Array[Image]) -> ArrayMesh:
	var sy := slices.size()
	var sx := slices[0].get_width()
	var sz := slices[0].get_height()
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var solid := func(x: int, y: int, z: int) -> bool:
		if x < 0 or x >= sx or y < 0 or y >= sy or z < 0 or z >= sz: return false
		return slices[y].get_pixel(x, z).a > 0.5
	for y in range(sy):
		for z in range(sz):
			for x in range(sx):
				if not solid.call(x, y, z): continue
				var col := slices[y].get_pixel(x, z)
				for d in [Vector3i.RIGHT, Vector3i.LEFT, Vector3i.UP, Vector3i.DOWN, Vector3i.BACK, Vector3i.FORWARD]:
					if solid.call(x + d.x, y + d.y, z + d.z): continue
					_emit_face(st, Vector3(x, y, z), Vector3(d), col)
	return st.commit()
`,
  };
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(HELP);
    return;
  }

  const preset = strFlag(flags, 'preset', 'coupe', ['coupe', 'keep', 'ship']);
  const resolution = Math.round(numFlag(flags, 'resolution', 16, 6, 48));
  const format = strFlag(flags, 'format', 'report', ['report', 'ts', 'unity', 'godot', 'obj']);
  const objPath = typeof flags.obj === 'string' && flags.obj.length > 0 ? flags.obj : null;

  const vol = objPath ? voxelizeObjFile(objPath, resolution) : buildPresetVolume(preset);
  const { faces, metrics } = bakeAndAnalyze(vol);
  const snippets = buildSnippets(metrics);

  if (flags.json) {
    console.log(JSON.stringify({
      spell: 'voxelization',
      source: objPath ?? preset,
      metrics,
      format,
      ...(format === 'obj'
        ? { objPreviewLines: buildObjMesh(faces).split('\n').slice(0, 24) }
        : format !== 'report'
          ? { code: snippets[format] }
          : {}),
    }, null, 2));
    return;
  }

  if (format === 'obj') {
    console.log(buildObjMesh(faces));
    return;
  }

  if (format !== 'report') {
    console.log(snippets[format]);
    return;
  }

  const d = metrics.dimensions;
  console.log(`SpellTip · Voxelization (#140) 2D-Stack -> 3D-Voxel Bake Report`);
  console.log(`Source: ${objPath ?? preset} (${d.x}×${d.y}×${d.z}) | Solid Voxels: ${metrics.totalVoxels}`);
  console.log(`------------------------------------------------------------------`);
  console.log(`BEFORE · 2D Stacked Slices : ${String(metrics.sliceDraws).padStart(4)} draw calls | ${metrics.stackOverdrawRatio}× overdraw | tilt gaps`);
  console.log(`AFTER  · Baked 3D Voxels   : ${String(metrics.bakedDraws).padStart(4)} draw call  | 1.0× overdraw | 0 gaps (-${metrics.drawReductionPct}% draws)`);
  console.log(`Hidden Face Culling        : ${metrics.rawCubeFaces} -> ${metrics.exposedFaces} faces (-${metrics.hiddenFaceCulledPct}% culled, ${metrics.hiddenInteriorVoxels} interior voxels hollowed)`);
  console.log(`With Optional Greedy Merge : ${metrics.exposedFaces} -> ${metrics.greedyBakedQuads} quads (${metrics.greedyTriangles} triangles)`);
}

main();
