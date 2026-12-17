#!/usr/bin/env node
/**
 * SpellTip · Greedy Meshing (#138) 6-Axis Voxel Mesh Analyzer & Multi-Engine Generator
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

const HELP = `SpellTip Greedy Meshing — 6-Axis Voxel Mesh Analyzer & Multi-Engine Generator

Usage:
  node scripts/generate.mjs [options]

Options:
  --preset <name>    citadel | arch | terrace | hollow-box (default: citadel)
  --size <n>         Chunk edge size for hollow-box preset (4..48, default: 16)
  --format <target>  report | three-ts | unity | godot (default: report)
  --json             Output structured JSON metrics and generated code
  --help             Show this help message
`;

const MAT_EMPTY = 0;
const MAT_STONE = 1;
const MAT_SLATE = 2;
const MAT_AMBER = 3;

class VoxelGrid {
  constructor(sx, sy, sz) {
    this.sx = sx;
    this.sy = sy;
    this.sz = sz;
    this.data = new Uint8Array(sx * sy * sz);
  }
  set(x, y, z, mat) {
    if (x < 0 || x >= this.sx || y < 0 || y >= this.sy || z < 0 || z >= this.sz) return;
    this.data[(y * this.sz + z) * this.sx + x] = mat;
  }
  get(x, y, z) {
    if (x < 0 || x >= this.sx || y < 0 || y >= this.sy || z < 0 || z >= this.sz) return 0;
    return this.data[(y * this.sz + z) * this.sx + x];
  }
  fillBox(x0, y0, z0, x1, y1, z1, mat) {
    for (let y = y0; y <= y1; y++)
      for (let z = z0; z <= z1; z++)
        for (let x = x0; x <= x1; x++)
          this.set(x, y, z, mat);
  }
}

function buildPreset(preset, size) {
  if (preset === 'hollow-box') {
    const n = Math.max(4, Math.min(48, Math.round(size)));
    const g = new VoxelGrid(n, n, n);
    g.fillBox(0, 0, 0, n - 1, n - 1, n - 1, MAT_STONE);
    g.fillBox(1, 1, 1, n - 2, n - 2, n - 2, MAT_EMPTY);
    g.fillBox(0, 0, 0, n - 1, 0, n - 1, MAT_SLATE);
    const bandY = Math.max(1, Math.floor(n / 2));
    g.fillBox(0, bandY, 0, n - 1, bandY, 0, MAT_AMBER);
    g.fillBox(0, bandY, n - 1, n - 1, bandY, n - 1, MAT_AMBER);
    g.fillBox(0, bandY, 0, 0, bandY, n - 1, MAT_AMBER);
    g.fillBox(n - 1, bandY, 0, n - 1, bandY, n - 1, MAT_AMBER);
    // Open front doorway
    const mid = Math.floor(n / 2);
    g.fillBox(Math.max(1, mid - 1), 1, n - 1, Math.min(n - 2, mid), Math.max(1, bandY - 1), n - 1, MAT_EMPTY);
    return g;
  }
  if (preset === 'arch') {
    const b = new VoxelGrid(14, 9, 8);
    b.fillBox(0, 0, 0, 4, 0, 7, MAT_SLATE);
    b.fillBox(9, 0, 0, 13, 0, 7, MAT_SLATE);
    b.fillBox(0, 1, 1, 3, 5, 6, MAT_STONE);
    b.fillBox(10, 1, 1, 13, 5, 6, MAT_STONE);
    b.fillBox(4, 3, 1, 4, 5, 6, MAT_STONE);
    b.fillBox(9, 3, 1, 9, 5, 6, MAT_STONE);
    b.fillBox(5, 4, 1, 5, 5, 6, MAT_STONE);
    b.fillBox(8, 4, 1, 8, 5, 6, MAT_STONE);
    b.fillBox(6, 5, 1, 7, 5, 6, MAT_STONE);
    b.fillBox(0, 6, 0, 13, 6, 7, MAT_STONE);
    b.fillBox(0, 6, 0, 13, 6, 0, MAT_AMBER);
    b.fillBox(0, 6, 7, 13, 6, 7, MAT_AMBER);
    b.fillBox(0, 7, 2, 13, 7, 5, MAT_SLATE);
    b.fillBox(0, 7, 3, 13, 7, 4, MAT_AMBER);
    b.fillBox(0, 7, 1, 13, 8, 1, MAT_STONE);
    b.fillBox(0, 7, 6, 13, 8, 6, MAT_STONE);
    b.fillBox(5, 8, 1, 8, 8, 1, MAT_EMPTY);
    b.fillBox(5, 8, 6, 8, 8, 6, MAT_EMPTY);
    return b;
  }
  if (preset === 'terrace') {
    const b = new VoxelGrid(12, 9, 12);
    b.fillBox(0, 0, 0, 11, 0, 11, MAT_SLATE);
    b.fillBox(0, 1, 0, 11, 1, 11, MAT_STONE);
    b.fillBox(8, 1, 8, 11, 1, 11, MAT_EMPTY);
    b.fillBox(0, 2, 0, 11, 3, 6, MAT_STONE);
    b.fillBox(0, 2, 7, 6, 3, 11, MAT_STONE);
    b.fillBox(1, 2, 6, 10, 2, 6, MAT_AMBER);
    b.fillBox(6, 2, 6, 6, 2, 10, MAT_AMBER);
    b.fillBox(0, 4, 0, 8, 4, 5, MAT_SLATE);
    b.fillBox(0, 4, 6, 4, 4, 9, MAT_SLATE);
    b.fillBox(0, 5, 0, 8, 5, 5, MAT_STONE);
    b.fillBox(0, 5, 6, 4, 5, 9, MAT_STONE);
    b.fillBox(0, 6, 0, 5, 7, 4, MAT_STONE);
    b.fillBox(0, 7, 0, 5, 7, 4, MAT_AMBER);
    b.fillBox(0, 8, 0, 3, 8, 3, MAT_STONE);
    return b;
  }
  // Default: citadel (12x10x12)
  const b = new VoxelGrid(12, 10, 12);
  b.fillBox(0, 0, 0, 11, 0, 11, MAT_SLATE);
  b.fillBox(1, 1, 1, 10, 1, 10, MAT_SLATE);
  b.fillBox(0, 1, 0, 11, 4, 0, MAT_STONE);
  b.fillBox(0, 1, 11, 11, 4, 11, MAT_STONE);
  b.fillBox(0, 1, 0, 0, 4, 11, MAT_STONE);
  b.fillBox(11, 1, 0, 11, 4, 11, MAT_STONE);
  b.fillBox(0, 3, 0, 11, 3, 0, MAT_AMBER);
  b.fillBox(0, 3, 11, 11, 3, 11, MAT_AMBER);
  b.fillBox(0, 3, 0, 0, 3, 11, MAT_AMBER);
  b.fillBox(11, 3, 0, 11, 3, 11, MAT_AMBER);
  b.fillBox(4, 1, 11, 7, 2, 11, MAT_EMPTY);
  b.fillBox(4, 0, 11, 7, 0, 11, MAT_AMBER);
  b.fillBox(0, 5, 0, 2, 5, 2, MAT_STONE);
  b.fillBox(9, 5, 0, 11, 5, 2, MAT_STONE);
  b.fillBox(0, 5, 9, 2, 5, 11, MAT_STONE);
  b.fillBox(9, 5, 9, 11, 5, 11, MAT_STONE);
  b.fillBox(4, 5, 11, 7, 5, 11, MAT_STONE);
  b.fillBox(11, 5, 4, 11, 5, 7, MAT_STONE);
  b.fillBox(1, 2, 1, 5, 8, 5, MAT_STONE);
  b.fillBox(1, 7, 1, 5, 7, 5, MAT_AMBER);
  b.fillBox(2, 8, 2, 4, 8, 4, MAT_SLATE);
  b.fillBox(1, 9, 1, 2, 9, 2, MAT_STONE);
  b.fillBox(4, 9, 4, 5, 9, 5, MAT_STONE);
  b.fillBox(1, 9, 4, 2, 9, 5, MAT_STONE);
  b.fillBox(4, 9, 1, 5, 9, 2, MAT_STONE);
  return b;
}

function runGreedyMesher(grid) {
  const dims = [grid.sx, grid.sy, grid.sz];
  let solidVoxels = 0;
  for (let i = 0; i < grid.data.length; i++) {
    if (grid.data[i] !== 0) solidVoxels++;
  }

  let naiveQuads = 0;
  let greedyQuads = 0;
  let greedyArea = 0;
  const slices = [];
  const axisNames = ['X', 'Y', 'Z'];

  for (let d = 0; d < 3; d++) {
    const u = (d + 1) % 3;
    const v = (d + 2) % 3;
    const x = [0, 0, 0];
    const q = [0, 0, 0];
    q[d] = 1;
    const mask = new Int16Array(dims[u] * dims[v]);

    for (x[d] = -1; x[d] < dims[d]; x[d]++) {
      let n = 0;
      let sliceNaive = 0;
      for (x[v] = 0; x[v] < dims[v]; x[v]++) {
        for (x[u] = 0; x[u] < dims[u]; x[u]++) {
          const a = x[d] >= 0 ? grid.get(x[0], x[1], x[2]) : 0;
          const b = x[d] < dims[d] - 1 ? grid.get(x[0] + q[0], x[1] + q[1], x[2] + q[2]) : 0;
          if ((a !== 0) === (b !== 0)) {
            mask[n++] = 0;
          } else if (a !== 0) {
            mask[n++] = a;
            sliceNaive++;
          } else {
            mask[n++] = -b;
            sliceNaive++;
          }
        }
      }
      if (sliceNaive === 0) continue;
      naiveQuads += sliceNaive;

      let sliceGreedy = 0;
      let maxQuadArea = 0;
      n = 0;
      for (let j = 0; j < dims[v]; j++) {
        for (let i = 0; i < dims[u]; ) {
          const c = mask[n];
          if (c !== 0) {
            let w = 1;
            while (i + w < dims[u] && mask[n + w] === c) w++;
            let h = 1;
            outer: for (; j + h < dims[v]; h++) {
              for (let k = 0; k < w; k++) {
                if (mask[n + k + h * dims[u]] !== c) break outer;
              }
            }
            greedyQuads++;
            sliceGreedy++;
            const area = w * h;
            greedyArea += area;
            if (area > maxQuadArea) maxQuadArea = area;
            for (let l = 0; l < h; l++) {
              for (let k = 0; k < w; k++) {
                mask[n + k + l * dims[u]] = 0;
              }
            }
            i += w;
            n += w;
          } else {
            i++;
            n++;
          }
        }
      }

      slices.push({
        slice: `${axisNames[d]}${String(x[d] + 1).padStart(2, '0')}`,
        naiveQuads: sliceNaive,
        greedyQuads: sliceGreedy,
        savedQuads: sliceNaive - sliceGreedy,
        maxQuadArea,
      });
    }
  }

  const rawCubeFaces = solidVoxels * 6;
  const reductionPct = naiveQuads > 0 ? Number((((1 - greedyQuads / naiveQuads) * 100)).toFixed(1)) : 0;
  const topSlices = slices
    .sort((a, b) => b.savedQuads - a.savedQuads)
    .slice(0, 6);

  return {
    metrics: {
      solidVoxels,
      rawCubeFaces,
      naiveQuads,
      naiveTriangles: naiveQuads * 2,
      naiveVertices: naiveQuads * 4,
      greedyQuads,
      greedyTriangles: greedyQuads * 2,
      greedyVertices: greedyQuads * 4,
      reductionPct,
      areaConserved: greedyArea === naiveQuads,
    },
    topSlices,
  };
}

function buildCodeSnippets(dims) {
  const [sx, sy, sz] = dims;
  return {
    'three-ts': `// Three.js TypeScript — 6-Axis Greedy Mesher (chunk ${sx}x${sy}x${sz})
import * as THREE from 'three';

export function buildGreedyChunkGeometry(
  voxels: Uint8Array,
  dims: readonly [number, number, number] = [${sx}, ${sy}, ${sz}],
): THREE.BufferGeometry {
  const [sx, sy, sz] = dims;
  const get = (x: number, y: number, z: number): number =>
    x < 0 || x >= sx || y < 0 || y >= sy || z < 0 || z >= sz
      ? 0
      : voxels[(y * sz + z) * sx + x]!;

  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const materials: number[] = [];
  const indices: number[] = [];

  for (let d = 0; d < 3; d++) {
    const u = (d + 1) % 3;
    const v = (d + 2) % 3;
    const x = [0, 0, 0];
    const q = [0, 0, 0];
    q[d] = 1;
    const mask = new Int16Array(dims[u]! * dims[v]!);

    for (x[d] = -1; x[d] < dims[d]!; x[d]++) {
      let n = 0;
      for (x[v] = 0; x[v] < dims[v]!; x[v]++) {
        for (x[u] = 0; x[u] < dims[u]!; x[u]++) {
          const a = x[d]! >= 0 ? get(x[0]!, x[1]!, x[2]!) : 0;
          const b = x[d]! < dims[d]! - 1 ? get(x[0]! + q[0]!, x[1]! + q[1]!, x[2]! + q[2]!) : 0;
          mask[n++] = (a !== 0) === (b !== 0) ? 0 : a !== 0 ? a : -b;
        }
      }

      n = 0;
      for (let j = 0; j < dims[v]!; j++) {
        for (let i = 0; i < dims[u]!; ) {
          const c = mask[n]!;
          if (c !== 0) {
            let w = 1;
            while (i + w < dims[u]! && mask[n + w] === c) w++;
            let h = 1;
            outer: for (; j + h < dims[v]!; h++) {
              for (let k = 0; k < w; k++) {
                if (mask[n + k + h * dims[u]!] !== c) break outer;
              }
            }
            const p = [0, 0, 0];
            p[d] = x[d]! + 1; p[u] = i; p[v] = j;
            const du = [0, 0, 0]; du[u] = w;
            const dv = [0, 0, 0]; dv[v] = h;
            const sign = c > 0 ? 1 : -1;
            const matId = Math.abs(c);
            const norm = [0, 0, 0]; norm[d] = sign;
            const base = positions.length / 3;

            const corners = sign > 0
              ? [p, [p[0]!+du[0]!, p[1]!+du[1]!, p[2]!+du[2]!], [p[0]!+du[0]!+dv[0]!, p[1]!+du[1]!+dv[1]!, p[2]!+du[2]!+dv[2]!], [p[0]!+dv[0]!, p[1]!+dv[1]!, p[2]!+dv[2]!]]
              : [p, [p[0]!+dv[0]!, p[1]!+dv[1]!, p[2]!+dv[2]!], [p[0]!+du[0]!+dv[0]!, p[1]!+du[1]!+dv[1]!, p[2]!+du[2]!+dv[2]!], [p[0]!+du[0]!, p[1]!+du[1]!, p[2]!+du[2]!]];

            for (const cPos of corners) {
              positions.push(cPos[0]!, cPos[1]!, cPos[2]!);
              normals.push(norm[0]!, norm[1]!, norm[2]!);
              materials.push(matId);
            }
            // Raw tile-span UVs: sample with fract(vUv) + Texture2DArray in fragment shader
            uvs.push(0, 0, sign > 0 ? w : h, 0, sign > 0 ? w : h, sign > 0 ? h : w, 0, sign > 0 ? h : w);
            indices.push(base, base + 1, base + 2, base, base + 2, base + 3);

            for (let l = 0; l < h; l++)
              for (let k = 0; k < w; k++)
                mask[n + k + l * dims[u]!] = 0;
            i += w; n += w;
          } else {
            i++; n++;
          }
        }
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('aMaterialId', new THREE.Float32BufferAttribute(materials, 1));
  geo.setIndex(indices);
  return geo;
}`,
    unity: `// Unity C# — 6-Axis Greedy Mesher (left-handed clockwise outward winding, chunk ${sx}x${sy}x${sz})
using System.Collections.Generic;
using UnityEngine;

public static class GreedyVoxelMesher
{
    public static Mesh Build(byte[] voxels, int sx = ${sx}, int sy = ${sy}, int sz = ${sz})
    {
        int[] dims = { sx, sy, sz };
        int Get(int x, int y, int z) =>
            (x < 0 || x >= sx || y < 0 || y >= sy || z < 0 || z >= sz) ? 0 : voxels[(y * sz + z) * sx + x];

        var verts = new List<Vector3>();
        var norms = new List<Vector3>();
        var uvs = new List<Vector2>();
        var tris = new List<int>();

        for (int d = 0; d < 3; d++)
        {
            int u = (d + 1) % 3, v = (d + 2) % 3;
            int[] x = new int[3], q = new int[3];
            q[d] = 1;
            short[] mask = new short[dims[u] * dims[v]];

            for (x[d] = -1; x[d] < dims[d]; x[d]++)
            {
                int n = 0;
                for (x[v] = 0; x[v] < dims[v]; x[v]++)
                for (x[u] = 0; x[u] < dims[u]; x[u]++)
                {
                    int a = x[d] >= 0 ? Get(x[0], x[1], x[2]) : 0;
                    int b = x[d] < dims[d] - 1 ? Get(x[0] + q[0], x[1] + q[1], x[2] + q[2]) : 0;
                    mask[n++] = (short)((a != 0) == (b != 0) ? 0 : (a != 0 ? a : -b));
                }

                n = 0;
                for (int j = 0; j < dims[v]; j++)
                for (int i = 0; i < dims[u];)
                {
                    short c = mask[n];
                    if (c == 0) { i++; n++; continue; }

                    int w = 1;
                    while (i + w < dims[u] && mask[n + w] == c) w++;
                    int h = 1;
                    bool done = false;
                    for (; j + h < dims[v] && !done; h++)
                        for (int k = 0; k < w; k++)
                            if (mask[n + k + h * dims[u]] != c) { done = true; break; }
                    if (done) h--;

                    int[] p = new int[3]; p[d] = x[d] + 1; p[u] = i; p[v] = j;
                    int[] du = new int[3]; du[u] = w;
                    int[] dv = new int[3]; dv[v] = h;
                    float sign = c > 0 ? 1f : -1f;
                    var normal = new Vector3(d == 0 ? sign : 0, d == 1 ? sign : 0, d == 2 ? sign : 0);
                    var p0 = new Vector3(p[0], p[1], p[2]);
                    var vU = new Vector3(du[0], du[1], du[2]);
                    var vV = new Vector3(dv[0], dv[1], dv[2]);

                    int baseIdx = verts.Count;
                    verts.Add(p0);
                    verts.Add(p0 + vU);
                    verts.Add(p0 + vU + vV);
                    verts.Add(p0 + vV);
                    for (int k = 0; k < 4; k++) norms.Add(normal);
                    // Raw (w, h) UVs for Texture2DArray + frac(uv) shader tiling
                    uvs.Add(new Vector2(0, 0));
                    uvs.Add(new Vector2(w, 0));
                    uvs.Add(new Vector2(w, h));
                    uvs.Add(new Vector2(0, h));

                    // Unity uses left-handed CW front faces: cyclic (u, v) gives vU x vV = +e_d (CW from +d)
                    if (c > 0) { tris.AddRange(new[] { baseIdx, baseIdx + 1, baseIdx + 2, baseIdx, baseIdx + 2, baseIdx + 3 }); }
                    else       { tris.AddRange(new[] { baseIdx, baseIdx + 2, baseIdx + 1, baseIdx, baseIdx + 3, baseIdx + 2 }); }

                    for (int l = 0; l < h; l++)
                        for (int k = 0; k < w; k++)
                            mask[n + k + l * dims[u]] = 0;
                    i += w; n += w;
                }
            }
        }

        var mesh = new Mesh { indexFormat = verts.Count > 65000 ? UnityEngine.Rendering.IndexFormat.UInt32 : UnityEngine.Rendering.IndexFormat.UInt16 };
        mesh.SetVertices(verts);
        mesh.SetNormals(norms);
        mesh.SetUVs(0, uvs);
        mesh.SetTriangles(tris, 0);
        mesh.RecalculateBounds();
        return mesh;
    }
}`,
    godot: `# Godot 4 GDScript — 6-Axis Greedy Mesher (chunk ${sx}x${sy}x${sz})
class_name GreedyVoxelMesher

static func build_mesh(voxels: PackedByteArray, dims := Vector3i(${sx}, ${sy}, ${sz})) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var d_arr := [dims.x, dims.y, dims.z]

	for d in range(3):
		var u := (d + 1) % 3
		var v := (d + 2) % 3
		var x := [0, 0, 0]
		var q := [0, 0, 0]
		q[d] = 1
		var mask := PackedInt32Array()
		mask.resize(d_arr[u] * d_arr[v])

		for slice in range(-1, d_arr[d]):
			x[d] = slice
			var n := 0
			for j in range(d_arr[v]):
				x[v] = j
				for i in range(d_arr[u]):
					x[u] = i
					var a := voxels[(x[1] * dims.z + x[2]) * dims.x + x[0]] if slice >= 0 else 0
					var b := voxels[((x[1] + q[1]) * dims.z + (x[2] + q[2])) * dims.x + (x[0] + q[0])] if slice < d_arr[d] - 1 else 0
					mask[n] = 0 if ((a != 0) == (b != 0)) else (a if a != 0 else -b)
					n += 1

			n = 0
			for j in range(d_arr[v]):
				var i := 0
				while i < d_arr[u]:
					var c := mask[n]
					if c == 0:
						i += 1; n += 1; continue
					var w := 1
					while i + w < d_arr[u] and mask[n + w] == c:
						w += 1
					var h := 1
					var stop := false
					while j + h < d_arr[v] and not stop:
						for k in range(w):
							if mask[n + k + h * d_arr[u]] != c:
								stop = true; break
						if not stop:
							h += 1

					var p := [0.0, 0.0, 0.0]; p[d] = float(slice + 1); p[u] = float(i); p[v] = float(j)
					var du := [0.0, 0.0, 0.0]; du[u] = float(w)
					var dv := [0.0, 0.0, 0.0]; dv[v] = float(h)
					var sign_f := 1.0 if c > 0 else -1.0
					var nrm := Vector3(sign_f if d == 0 else 0.0, sign_f if d == 1 else 0.0, sign_f if d == 2 else 0.0)
					var p0 := Vector3(p[0], p[1], p[2])
					var vu := Vector3(du[0], du[1], du[2])
					var vv := Vector3(dv[0], dv[1], dv[2])
					# Godot 4 uses right-handed CW front faces (opposite of OpenGL CCW)
					var pts := [p0, p0 + vv, p0 + vu + vv, p0 + vu] if c > 0 else [p0, p0 + vu, p0 + vu + vv, p0 + vv]
					var q_uvs := [Vector2(0, 0), Vector2(0, h), Vector2(w, h), Vector2(w, 0)] if c > 0 else [Vector2(0, 0), Vector2(w, 0), Vector2(w, h), Vector2(0, h)]

					for tri_i in [0, 1, 2, 0, 2, 3]:
						st.set_normal(nrm)
						st.set_uv(q_uvs[tri_i])
						st.add_vertex(pts[tri_i])

					for l in range(h):
						for k in range(w):
							mask[n + k + l * d_arr[u]] = 0
					i += w; n += w

	return st.commit()`,
  };
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(HELP);
    return;
  }

  const preset = strFlag(flags, 'preset', 'citadel', ['citadel', 'arch', 'terrace', 'hollow-box']);
  const size = numFlag(flags, 'size', 16, 4, 48);
  const format = strFlag(flags, 'format', 'report', ['report', 'three-ts', 'unity', 'godot']);

  const grid = buildPreset(preset, size);
  const dims = [grid.sx, grid.sy, grid.sz];
  const { metrics, topSlices } = runGreedyMesher(grid);
  const snippets = buildCodeSnippets(dims);

  if (flags.json) {
    console.log(JSON.stringify({
      spell: 'greedy-meshing',
      preset,
      dimensions: { x: grid.sx, y: grid.sy, z: grid.sz },
      metrics,
      topSlices,
      format,
      ...(format !== 'report' ? { code: snippets[format] } : {}),
    }, null, 2));
    return;
  }

  if (format !== 'report') {
    console.log(snippets[format]);
    return;
  }

  console.log(`SpellTip · Greedy Meshing (#138) Benchmark Report`);
  console.log(`Preset: ${preset} (${grid.sx}×${grid.sy}×${grid.sz}) | Solid Voxels: ${metrics.solidVoxels}`);
  console.log(`------------------------------------------------------------------`);
  console.log(`Raw Unculled Cube Faces : ${String(metrics.rawCubeFaces).padStart(5)} quads (${metrics.rawCubeFaces * 2} tris)`);
  console.log(`Naive Exposed Culling   : ${String(metrics.naiveQuads).padStart(5)} quads (${metrics.naiveTriangles} tris, ${metrics.naiveVertices} verts)`);
  console.log(`6-Axis Greedy Meshing   : ${String(metrics.greedyQuads).padStart(5)} quads (${metrics.greedyTriangles} tris, ${metrics.greedyVertices} verts)`);
  console.log(`Geometry Reduction      : -${metrics.reductionPct}% quads/tris | Area Conserved: ${metrics.areaConserved ? 'PASS' : 'FAIL'}`);
  console.log(`------------------------------------------------------------------`);
  console.log(`Top Merged 2D Slices:`);
  for (const s of topSlices) {
    console.log(`  ${s.slice}  ${String(s.naiveQuads).padStart(3)}Q -> ${String(s.greedyQuads).padStart(2)}Q  (saved ${String(s.savedQuads).padStart(3)}Q, max merged rect ${s.maxQuadArea} cells)`);
  }
}

main();
