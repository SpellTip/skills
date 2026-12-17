#!/usr/bin/env node
/**
 * SpellTip · Voxel DDA Raycasting (#139)
 * Real 3D Amanatides & Woo DDA Tracer, Fixed-Step Leak Comparator & Multi-Engine Code Generator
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

const GX = 12;
const GY = 9;
const GZ = 12;
const STRIDE_Y = GX * GZ;

function parseVec3(raw, fallback) {
  if (!raw || raw === true) return fallback;
  const parts = String(raw).split(',').map((s) => Number(s.trim()));
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    throw new Error(`Invalid 3D vector "${raw}". Expected x,y,z`);
  }
  return parts;
}

function normalize3(v) {
  const len = Math.hypot(v[0], v[1], v[2]);
  if (len <= 1e-12) throw new Error('Ray direction vector cannot be zero.');
  return [v[0] / len, v[1] / len, v[2] / len];
}

function clampInt(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

/**
 * Diagnostic 12×9×12 architectural voxel grid with 1-voxel-thin walls, mullions, and pillars
 * so the CLI genuinely demonstrates DDA exact traversal vs. fixed-step thin-wall leaks.
 */
function buildDiagnosticGrid() {
  const grid = new Uint8Array(GX * GY * GZ);
  const set = (x, y, z, m) => {
    if (x >= 0 && x < GX && y >= 0 && y < GY && z >= 0 && z < GZ) {
      grid[y * STRIDE_Y + z * GX + x] = m;
    }
  };
  // Floor plinth (y = 0)
  for (let z = 0; z < GZ; z++) {
    for (let x = 0; x < GX; x++) set(x, 0, z, 1);
  }
  // 1-voxel thin back wall (z = 1) with window slits
  for (let y = 1; y <= 6; y++) {
    for (let x = 1; x <= 10; x++) {
      if ((x === 3 || x === 5 || x === 8) && y >= 2 && y <= 4) continue;
      set(x, y, 1, 2);
    }
  }
  // Slender 1-voxel pillars along x = 1 and freestanding archway posts at z = 9 & (5,y,5)
  for (const pz of [3, 6, 9]) {
    for (let y = 1; y <= 5; y++) set(1, y, pz, 3);
  }
  for (let y = 1; y <= 4; y++) {
    set(5, y, 9, 3);
    set(9, y, 9, 3);
    set(5, y, 5, 4);
    set(6, y, 5, 4);
    set(10, y, 4, 3);
  }
  return grid;
}

function traceDda3D(grid, origin, dir, maxSteps) {
  const [ox, oy, oz] = origin;
  const [dx, dy, dz] = dir;
  const hasX = Math.abs(dx) > 1e-8;
  const hasY = Math.abs(dy) > 1e-8;
  const hasZ = Math.abs(dz) > 1e-8;
  const invDx = hasX ? 1 / dx : 1e30;
  const invDy = hasY ? 1 / dy : 1e30;
  const invDz = hasZ ? 1 / dz : 1e30;

  let tx0 = (0 - ox) * invDx, tx1 = (GX - ox) * invDx;
  if (tx0 > tx1) [tx0, tx1] = [tx1, tx0];
  let ty0 = (0 - oy) * invDy, ty1 = (GY - oy) * invDy;
  if (ty0 > ty1) [ty0, ty1] = [ty1, ty0];
  let tz0 = (0 - oz) * invDz, tz1 = (GZ - oz) * invDz;
  if (tz0 > tz1) [tz0, tz1] = [tz1, tz0];

  const tNear = Math.max(tx0, ty0, tz0);
  const tFar = Math.min(tx1, ty1, tz1);
  if (tFar < 0 || tNear > tFar) {
    return { hit: false, steps: 0, visited: [], allSolidAlongRay: [], normal: null, hitVoxel: null, tHit: null };
  }

  const entryAxis = tx0 >= ty0 && tx0 >= tz0 ? 0 : ty0 >= tz0 ? 1 : 2;
  const tStart = tNear > 0 ? tNear + 1e-4 : 0;
  const sx = ox + dx * tStart;
  const sy = oy + dy * tStart;
  const sz = oz + dz * tStart;

  let ix = clampInt(Math.floor(sx), 0, GX - 1);
  let iy = clampInt(Math.floor(sy), 0, GY - 1);
  let iz = clampInt(Math.floor(sz), 0, GZ - 1);

  const stepX = dx >= 0 ? 1 : -1;
  const stepY = dy >= 0 ? 1 : -1;
  const stepZ = dz >= 0 ? 1 : -1;

  const tDeltaX = hasX ? Math.abs(invDx) : 1e30;
  const tDeltaY = hasY ? Math.abs(invDy) : 1e30;
  const tDeltaZ = hasZ ? Math.abs(invDz) : 1e30;

  let tMaxX = hasX ? ((stepX > 0 ? ix + 1 : ix) - sx) * invDx : 1e30;
  let tMaxY = hasY ? ((stepY > 0 ? iy + 1 : iy) - sy) * invDy : 1e30;
  let tMaxZ = hasZ ? ((stepZ > 0 ? iz + 1 : iz) - sz) * invDz : 1e30;

  let hitAxis = entryAxis;
  let tLocal = 0;
  const visited = [];
  const allSolidAlongRay = [];
  let firstHit = null;

  for (let i = 0; i < maxSteps; i++) {
    const mat = grid[iy * STRIDE_Y + iz * GX + ix];
    const tCurr = Number((tStart + tLocal).toFixed(4));
    if (!firstHit) {
      visited.push({ voxel: [ix, iy, iz], t: tCurr, solid: mat !== 0 });
    }
    if (mat !== 0) {
      const normal = [
        hitAxis === 0 ? -stepX : 0,
        hitAxis === 1 ? -stepY : 0,
        hitAxis === 2 ? -stepZ : 0,
      ];
      allSolidAlongRay.push({ voxel: [ix, iy, iz], t: tCurr, normal });
      if (!firstHit) {
        firstHit = { voxel: [ix, iy, iz], t: tCurr, normal, steps: i + 1 };
      }
    }

    if (tMaxX < tMaxY) {
      if (tMaxX < tMaxZ) {
        tLocal = tMaxX;
        ix += stepX;
        if (ix < 0 || ix >= GX) break;
        tMaxX += tDeltaX;
        hitAxis = 0;
      } else {
        tLocal = tMaxZ;
        iz += stepZ;
        if (iz < 0 || iz >= GZ) break;
        tMaxZ += tDeltaZ;
        hitAxis = 2;
      }
    } else if (tMaxY < tMaxZ) {
      tLocal = tMaxY;
      iy += stepY;
      if (iy < 0 || iy >= GY) break;
      tMaxY += tDeltaY;
      hitAxis = 1;
    } else {
      tLocal = tMaxZ;
      iz += stepZ;
      if (iz < 0 || iz >= GZ) break;
      tMaxZ += tDeltaZ;
      hitAxis = 2;
    }
  }

  return {
    hit: Boolean(firstHit),
    steps: firstHit ? firstHit.steps : visited.length,
    hitVoxel: firstHit ? firstHit.voxel : null,
    normal: firstHit ? firstHit.normal : null,
    tHit: firstHit ? firstHit.t : null,
    visited,
    allSolidAlongRay,
  };
}

function traceFixedStep3D(grid, origin, dir, stepSize, maxSteps) {
  const [ox, oy, oz] = origin;
  const [dx, dy, dz] = dir;
  let steps = 0;
  for (let k = 1; k <= maxSteps; k++) {
    steps = k;
    const t = k * stepSize;
    const px = ox + dx * t;
    const py = oy + dy * t;
    const pz = oz + dz * t;
    if (px < 0 || px >= GX || py < 0 || py >= GY || pz < 0 || pz >= GZ) continue;
    const ix = Math.floor(px);
    const iy = Math.floor(py);
    const iz = Math.floor(pz);
    if (grid[iy * STRIDE_Y + iz * GX + ix] !== 0) {
      return { hit: true, steps, hitVoxel: [ix, iy, iz], tHit: Number(t.toFixed(4)) };
    }
  }
  return { hit: false, steps, hitVoxel: null, tHit: null };
}

function buildEngineCode(engine, maxSteps) {
  const snippets = {
    ts: `// 3D Amanatides & Woo Voxel DDA Raycaster + Exact Face Normal (TypeScript)
export interface VoxelHit {
  voxel: [number, number, number];
  normal: [number, number, number];
  t: number;
  steps: number;
}

export function raycastVoxelDDA(
  isSolid: (x: number, y: number, z: number) => boolean,
  gx: number, gy: number, gz: number,
  ox: number, oy: number, oz: number,
  dx: number, dy: number, dz: number,
  maxSteps = ${maxSteps},
): VoxelHit | null {
  const invX = Math.abs(dx) > 1e-8 ? 1 / dx : 1e30;
  const invY = Math.abs(dy) > 1e-8 ? 1 / dy : 1e30;
  const invZ = Math.abs(dz) > 1e-8 ? 1 / dz : 1e30;

  let tx0 = (0 - ox) * invX, tx1 = (gx - ox) * invX;
  if (tx0 > tx1) [tx0, tx1] = [tx1, tx0];
  let ty0 = (0 - oy) * invY, ty1 = (gy - oy) * invY;
  if (ty0 > ty1) [ty0, ty1] = [ty1, ty0];
  let tz0 = (0 - oz) * invZ, tz1 = (gz - oz) * invZ;
  if (tz0 > tz1) [tz0, tz1] = [tz1, tz0];

  const tNear = Math.max(tx0, ty0, tz0);
  const tFar = Math.min(tx1, ty1, tz1);
  if (tFar < 0 || tNear > tFar) return null;

  let hitAxis = tx0 >= ty0 && tx0 >= tz0 ? 0 : ty0 >= tz0 ? 1 : 2;
  const tStart = tNear > 0 ? tNear + 1e-4 : 0;
  const sx = ox + dx * tStart, sy = oy + dy * tStart, sz = oz + dz * tStart;

  let ix = Math.min(gx - 1, Math.max(0, Math.floor(sx)));
  let iy = Math.min(gy - 1, Math.max(0, Math.floor(sy)));
  let iz = Math.min(gz - 1, Math.max(0, Math.floor(sz)));

  const stepX = dx >= 0 ? 1 : -1, stepY = dy >= 0 ? 1 : -1, stepZ = dz >= 0 ? 1 : -1;
  const tDeltaX = Math.abs(invX), tDeltaY = Math.abs(invY), tDeltaZ = Math.abs(invZ);

  let tMaxX = Math.abs(dx) > 1e-8 ? ((stepX > 0 ? ix + 1 : ix) - sx) * invX : 1e30;
  let tMaxY = Math.abs(dy) > 1e-8 ? ((stepY > 0 ? iy + 1 : iy) - sy) * invY : 1e30;
  let tMaxZ = Math.abs(dz) > 1e-8 ? ((stepZ > 0 ? iz + 1 : iz) - sz) * invZ : 1e30;
  let tLocal = 0;

  for (let i = 0; i < maxSteps; i++) {
    if (isSolid(ix, iy, iz)) {
      return {
        voxel: [ix, iy, iz],
        normal: [hitAxis === 0 ? -stepX : 0, hitAxis === 1 ? -stepY : 0, hitAxis === 2 ? -stepZ : 0],
        t: tStart + tLocal,
        steps: i + 1,
      };
    }
    if (tMaxX < tMaxY) {
      if (tMaxX < tMaxZ) { tLocal = tMaxX; ix += stepX; if (ix < 0 || ix >= gx) break; tMaxX += tDeltaX; hitAxis = 0; }
      else { tLocal = tMaxZ; iz += stepZ; if (iz < 0 || iz >= gz) break; tMaxZ += tDeltaZ; hitAxis = 2; }
    } else if (tMaxY < tMaxZ) {
      tLocal = tMaxY; iy += stepY; if (iy < 0 || iy >= gy) break; tMaxY += tDeltaY; hitAxis = 1;
    } else {
      tLocal = tMaxZ; iz += stepZ; if (iz < 0 || iz >= gz) break; tMaxZ += tDeltaZ; hitAxis = 2;
    }
  }
  return null;
}`,
    glsl: `// 3D Amanatides & Woo Voxel DDA Raycaster (GLSL 300 es)
bool raycastVoxelDDA(
  vec3 ro, vec3 rd, ivec3 gridSize,
  out ivec3 hitCell, out vec3 hitNormal, out float hitT
) {
  vec3 invRd = 1.0 / mix(rd, vec3(1e-8), lessThan(abs(rd), vec3(1e-8)));
  vec3 t0 = (vec3(0.0) - ro) * invRd;
  vec3 t1 = (vec3(gridSize) - ro) * invRd;
  vec3 tMin = min(t0, t1);
  vec3 tMaxBox = max(t0, t1);
  float tNear = max(max(tMin.x, tMin.y), tMin.z);
  float tFar = min(min(tMaxBox.x, tMaxBox.y), tMaxBox.z);
  if (tFar < 0.0 || tNear > tFar) return false;

  float tStart = max(0.0, tNear) + 1e-4;
  vec3 pos = ro + rd * tStart;
  ivec3 cell = clamp(ivec3(floor(pos)), ivec3(0), gridSize - 1);
  ivec3 stepDir = ivec3(mix(vec3(-1.0), vec3(1.0), greaterThanEqual(rd, vec3(0.0))));
  vec3 tDelta = abs(invRd);
  vec3 nextBoundary = vec3(cell) + max(vec3(stepDir), vec3(0.0));
  vec3 tMax = (nextBoundary - pos) * invRd;
  bvec3 mask = equal(tMin, vec3(tNear));
  float tLocal = 0.0;

  for (int i = 0; i < ${maxSteps}; i++) {
    if (sampleVoxel(cell) > 0u) {
      hitCell = cell;
      hitNormal = normalize(-vec3(mask) * vec3(stepDir));
      hitT = tStart + tLocal;
      return true;
    }
    mask = lessThanEqual(tMax.xyz, min(tMax.yzx, tMax.zxy));
    tLocal = min(tMax.x, min(tMax.y, tMax.z));
    tMax += vec3(mask) * tDelta;
    cell += ivec3(mask) * stepDir;
    if (any(lessThan(cell, ivec3(0))) || any(greaterThanEqual(cell, gridSize))) break;
  }
  return false;
}`,
    wgsl: `// 3D Amanatides & Woo Voxel DDA Raycaster (WebGPU WGSL)
struct VoxelHit {
  hit: bool,
  cell: vec3<i32>,
  normal: vec3<f32>,
  t: f32,
};

fn raycastVoxelDDA(ro: vec3<f32>, rd: vec3<f32>, gridSize: vec3<i32>) -> VoxelHit {
  let safeRd = select(rd, vec3<f32>(1e-8), abs(rd) < vec3<f32>(1e-8));
  let invRd = 1.0 / safeRd;
  let t0 = (vec3<f32>(0.0) - ro) * invRd;
  let t1 = (vec3<f32>(gridSize) - ro) * invRd;
  let tMin = min(t0, t1);
  let tMaxBox = max(t0, t1);
  let tNear = max(max(tMin.x, tMin.y), tMin.z);
  let tFar = min(min(tMaxBox.x, tMaxBox.y), tMaxBox.z);
  if (tFar < 0.0 || tNear > tFar) {
    return VoxelHit(false, vec3<i32>(0), vec3<f32>(0.0), 0.0);
  }

  let tStart = max(0.0, tNear) + 1e-4;
  let pos = ro + rd * tStart;
  var cell = clamp(vec3<i32>(floor(pos)), vec3<i32>(0), gridSize - vec3<i32>(1));
  let stepDir = vec3<i32>(select(vec3<i32>(-1), vec3<i32>(1), rd >= vec3<f32>(0.0)));
  let tDelta = abs(invRd);
  let nextBound = vec3<f32>(cell) + max(vec3<f32>(stepDir), vec3<f32>(0.0));
  var tMax = (nextBound - pos) * invRd;
  var mask = vec3<f32>(tMin == vec3<f32>(tNear));
  var tLocal = 0.0;

  for (var i: i32 = 0; i < ${maxSteps}; i = i + 1) {
    if (sampleVoxel(cell) != 0u) {
      return VoxelHit(true, cell, normalize(-mask * vec3<f32>(stepDir)), tStart + tLocal);
    }
    let cmp = (tMax.xyz <= min(tMax.yzx, tMax.zxy));
    mask = vec3<f32>(cmp);
    tLocal = min(tMax.x, min(tMax.y, tMax.z));
    tMax = tMax + mask * tDelta;
    cell = cell + vec3<i32>(cmp) * stepDir;
    if (any(cell < vec3<i32>(0)) || any(cell >= gridSize)) { break; }
  }
  return VoxelHit(false, vec3<i32>(0), vec3<f32>(0.0), 0.0);
}`,
    unity: `// 3D Amanatides & Woo Voxel DDA Raycaster (Unity C#)
using UnityEngine;

public struct VoxelDdaHit
{
    public bool Hit;
    public Vector3Int Voxel;
    public Vector3Int Normal;
    public float Distance;
}

public static class VoxelDdaRaycaster
{
    public static VoxelDdaHit Raycast(
        System.Func<int, int, int, bool> isSolid,
        Vector3Int gridSize,
        Vector3 origin,
        Vector3 dir,
        int maxSteps = ${maxSteps})
    {
        dir.Normalize();
        float invX = Mathf.Abs(dir.x) > 1e-6f ? 1f / dir.x : 1e30f;
        float invY = Mathf.Abs(dir.y) > 1e-6f ? 1f / dir.y : 1e30f;
        float invZ = Mathf.Abs(dir.z) > 1e-6f ? 1f / dir.z : 1e30f;

        float tx0 = (0f - origin.x) * invX, tx1 = (gridSize.x - origin.x) * invX;
        if (tx0 > tx1) (tx0, tx1) = (tx1, tx0);
        float ty0 = (0f - origin.y) * invY, ty1 = (gridSize.y - origin.y) * invY;
        if (ty0 > ty1) (ty0, ty1) = (ty1, ty0);
        float tz0 = (0f - origin.z) * invZ, tz1 = (gridSize.z - origin.z) * invZ;
        if (tz0 > tz1) (tz0, tz1) = (tz1, tz0);

        float tNear = Mathf.Max(tx0, Mathf.Max(ty0, tz0));
        float tFar = Mathf.Min(tx1, Mathf.Min(ty1, tz1));
        if (tFar < 0f || tNear > tFar) return default;

        int hitAxis = (tx0 >= ty0 && tx0 >= tz0) ? 0 : (ty0 >= tz0 ? 1 : 2);
        float tStart = tNear > 0f ? tNear + 1e-4f : 0f;
        Vector3 start = origin + dir * tStart;

        int ix = Mathf.Clamp(Mathf.FloorToInt(start.x), 0, gridSize.x - 1);
        int iy = Mathf.Clamp(Mathf.FloorToInt(start.y), 0, gridSize.y - 1);
        int iz = Mathf.Clamp(Mathf.FloorToInt(start.z), 0, gridSize.z - 1);

        int stepX = dir.x >= 0f ? 1 : -1;
        int stepY = dir.y >= 0f ? 1 : -1;
        int stepZ = dir.z >= 0f ? 1 : -1;

        float tDeltaX = Mathf.Abs(invX), tDeltaY = Mathf.Abs(invY), tDeltaZ = Mathf.Abs(invZ);
        float tMaxX = Mathf.Abs(dir.x) > 1e-6f ? ((stepX > 0 ? ix + 1 : ix) - start.x) * invX : 1e30f;
        float tMaxY = Mathf.Abs(dir.y) > 1e-6f ? ((stepY > 0 ? iy + 1 : iy) - start.y) * invY : 1e30f;
        float tMaxZ = Mathf.Abs(dir.z) > 1e-6f ? ((stepZ > 0 ? iz + 1 : iz) - start.z) * invZ : 1e30f;
        float tLocal = 0f;

        for (int i = 0; i < maxSteps; i++)
        {
            if (isSolid(ix, iy, iz))
            {
                return new VoxelDdaHit
                {
                    Hit = true,
                    Voxel = new Vector3Int(ix, iy, iz),
                    Normal = new Vector3Int(hitAxis == 0 ? -stepX : 0, hitAxis == 1 ? -stepY : 0, hitAxis == 2 ? -stepZ : 0),
                    Distance = tStart + tLocal,
                };
            }
            if (tMaxX < tMaxY)
            {
                if (tMaxX < tMaxZ) { tLocal = tMaxX; ix += stepX; if (ix < 0 || ix >= gridSize.x) break; tMaxX += tDeltaX; hitAxis = 0; }
                else { tLocal = tMaxZ; iz += stepZ; if (iz < 0 || iz >= gridSize.z) break; tMaxZ += tDeltaZ; hitAxis = 2; }
            }
            else if (tMaxY < tMaxZ)
            {
                tLocal = tMaxY; iy += stepY; if (iy < 0 || iy >= gridSize.y) break; tMaxY += tDeltaY; hitAxis = 1;
            }
            else
            {
                tLocal = tMaxZ; iz += stepZ; if (iz < 0 || iz >= gridSize.z) break; tMaxZ += tDeltaZ; hitAxis = 2;
            }
        }
        return default;
    }
}`,
  };
  return snippets[engine];
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2));
  if (flags.help) {
    console.log(`Usage: node scripts/generate.mjs [options]

Options:
  --origin <x,y,z>     3D ray origin (default: 15.2,3.4,17.8)
  --dir <dx,dy,dz>     3D ray direction; auto-normalized (default: -0.61,0,-0.792)
  --max-steps <n>      Maximum DDA traversal iterations (default: 36)
  --fixed-step <dt>    Naive fixed-step increment for leak comparison (default: 0.68)
  --engine <target>    ts | glsl | wgsl | unity (default: ts)
  --json               Output structured traversal telemetry + generated code as JSON
  --help               Show this help message
`);
    return;
  }

  const origin = parseVec3(flags.origin, [15.2, 3.4, 17.8]);
  const dir = normalize3(parseVec3(flags.dir, [-0.61, 0, -0.792]));
  const maxSteps = Math.round(numFlag(flags, 'max-steps', 36, 4, 256));
  const fixedStep = numFlag(flags, 'fixed-step', 0.68, 0.05, 4);
  const engine = strFlag(flags, 'engine', 'ts', ['ts', 'glsl', 'wgsl', 'unity']);

  const grid = buildDiagnosticGrid();
  const dda = traceDda3D(grid, origin, dir, maxSteps);
  const fixedMax = Math.max(maxSteps, Math.ceil(34 / fixedStep));
  const fixedMarch = traceFixedStep3D(grid, origin, dir, fixedStep, fixedMax);

  const fixedHitT = fixedMarch.hit ? fixedMarch.tHit : Infinity;
  const skippedSolidVoxels = dda.allSolidAlongRay
    .filter((entry) => entry.t < fixedHitT - 0.05 && (!fixedMarch.hitVoxel || entry.voxel.join(',') !== fixedMarch.hitVoxel.join(',')))
    .map((entry) => entry.voxel);

  const comparison = {
    ddaSteps: dda.steps,
    fixedSteps: fixedMarch.steps,
    leaksDetected: skippedSolidVoxels.length,
    skippedSolidVoxels,
    exactMatch:
      dda.hit === fixedMarch.hit &&
      (!dda.hit || dda.hitVoxel.join(',') === fixedMarch.hitVoxel.join(',')),
  };

  const code = buildEngineCode(engine, maxSteps);

  if (flags.json) {
    console.log(
      JSON.stringify(
        {
          spell: 'voxel-dda-raycasting',
          gridSize: [GX, GY, GZ],
          origin,
          dir: dir.map((n) => Number(n.toFixed(5))),
          maxSteps,
          fixedStep,
          engine,
          dda: {
            hit: dda.hit,
            steps: dda.steps,
            hitVoxel: dda.hitVoxel,
            normal: dda.normal,
            tHit: dda.tHit,
            visited: dda.visited,
          },
          fixedMarch,
          comparison,
          code,
        },
        null,
        2,
      ),
    );
    return;
  }

  console.log(`=== Voxel DDA Raycasting (#139) Traversal Report ===`);
  console.log(`Origin: (${origin.join(', ')}) | Dir: (${dir.map((n) => n.toFixed(3)).join(', ')})`);
  console.log(
    `Exact 3D DDA     -> hit: ${dda.hit ? `(${dda.hitVoxel.join(',')}) N=(${dda.normal.join(',')}) t=${dda.tHit}` : 'MISS'} | steps: ${dda.steps}`,
  );
  console.log(
    `Fixed Step Δ${fixedStep} -> hit: ${fixedMarch.hit ? `(${fixedMarch.hitVoxel.join(',')}) t=${fixedMarch.tHit}` : 'MISS'} | steps: ${fixedMarch.steps} | leaks: ${comparison.leaksDetected}`,
  );
  if (skippedSolidVoxels.length > 0) {
    console.log(
      `Skipped solid voxels (thin-wall leaks): ${skippedSolidVoxels.map((v) => `(${v.join(',')})`).join(', ')}`,
    );
  }
  console.log(`\n--- Generated ${engine.toUpperCase()} Voxel DDA Implementation ---\n`);
  console.log(code);
}

main();
