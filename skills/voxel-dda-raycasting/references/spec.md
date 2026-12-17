# Voxel DDA Raycasting (体素 DDA 光线步进) — Reference Specification

- **Canonical Slug**: `voxel-dda-raycasting`
- **Spell No.**: `#139`
- **Chapter**: CH. III · Game Feel (游戏手感)
- **Aliases**: 体素 DDA 光线步进 · ボクセルDDAレイキャスティング
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/voxel-dda-raycasting
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/voxel-dda-raycasting
- **Live Markdown API**: https://spelltip.com/api/spells/voxel-dda-raycasting.md

## Core Insight

Fixed-step voxel raymarching punching holes through 1-voxel walls and wobbling on normals? Traverse exact grid boundaries with 3D Amanatides & Woo DDA.

> 中文要点：定长光线步进老是穿漏 1 格薄墙、法线抖动还白耗几倍步数？改用 3D Amanatides & Woo DDA 逐格精确踩线，零穿透直出精确法线与硬阴影。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Fix our 3D voxel raycaster so rays never skip through 1-block thin walls, always return the exact face normal, and cast crisp real-time hard shadows.
> 修复 3D 体素光线检测老是穿漏单格薄墙、面法线闪花的问题，并加上凿墙就能实时透光的 3D 硬阴影。

### Canonical Prompt Spec (After)

```text
Implement 3D Amanatides & Woo Voxel DDA Raycasting instead of fixed-step raymarching: intersect the ray with the voxel volume AABB to obtain exact grid entry tStart, initialize integer cell (ix, iy, iz), sign steps step = sign(dir), axis intervals tDelta = abs(1 / dir), and boundary distances tMax = ((step > 0 ? cell + 1 : cell) - startPos) / dir; on every loop iteration advance strictly along the minimum of (tMaxX, tMaxY, tMaxZ) while recording hitAxis to guarantee zero skipped 1-voxel thin walls and zero-cost exact face normals (-step on hitAxis), then cast a secondary 3D DDA shadow ray from hitPos + normal * 0.003 toward the sun direction.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Orbit the sunlit pillared atrium, watch the live 2D trace cross the 1-voxel pillars, and click a wall block to carve a skylight.
- **CAST: OFF (Default Failure)**: Fixed-step raymarching (Δt = 0.68) burns ~3× more steps, punches jagged leak holes straight through 1-voxel pillars and window mullions, bands normals into zebra ripples, and leaks shadow rays through solid stone.
- **CAST: ON (With Voxel DDA Raycasting)**: Exact 3D Amanatides & Woo DDA visits every intersected grid plane in ~9–11 steps with 0 thin-wall leaks, razor-sharp exact face normals, concave corner micro-AO, and live hard shadows streaming through freshly carved openings.

## Engineering Notes

Marching a ray through a 3D voxel grid with fixed increments (`t += dt`) forces an ugly lose-lose tradeoff: a coarse `dt` jumps clean over 1-voxel pillars, arches, and corners while landing deep inside cubes (corrupting face normals into banded chatter), whereas a tiny `dt` burns 5–10× more samples across empty air. **Voxel DDA Raycasting** (Amanatides & Woo’s Fast Voxel Traversal) jumps strictly from one integer cell boundary to the very next in exact mathematical order—guaranteeing **0 missed voxels**, **exact axis normals for free**, and crisp real-time 3D hard shadows.

### Engineering Mechanics

1. **Analytical Ray–AABB Volume Entry**: intersect the ray with the grid bounding box `[0, GX] × [0, GY] × [0, GZ]` via slab tests to skip all exterior empty space in O(1), nudging `tStart = max(0, tNear) + ε` into the exact entry cell `(ix, iy, iz)` and recording `entryAxis`.
2. **Initialize Exact Boundary Intervals**: precompute signed integer steps `step = sign(dir)`, per-axis crossing intervals `tDelta = abs(1 / dir)`, and initial distances to the first grid plane on each axis `tMax = ((step > 0 ? cell + 1 : cell) - startPos) / dir` (using `∞` whenever a direction component is near zero).
3. **Advance Strictly Along Minimum `tMax` for Free Exact Normals**: each iteration compares `tMaxX`, `tMaxY`, and `tMaxZ`, steps only the winning axis (`cell += step`, `tMax += tDelta`), and stores `hitAxis`—so the first solid cell hit yields the **100% exact face normal** (`-step` along `hitAxis`) and exact surface UV without a single gradient sample.
4. **Secondary 3D DDA Hard Shadow Rays**: offset the exact intersection point slightly outward (`hitPos + normal * 0.003`) to prevent self-intersection, skip back-facing surfaces (`N · L <= 0`), and run the same lightweight 3D DDA loop toward the sun for razor-sharp shadows that update immediately when voxels are carved or placed.

## Symptom Triggers & Multilingual Aliases

- **EN**: voxel dda raycasting, amanatides woo dda, 3d voxel traversal, fixed step raymarching skips thin walls, voxel hard shadows raycast, minecraft block picking dda, teardown voxel raytracer, 3d grid raycast algorithm
- **ZH**: 体素 DDA 光线步进、体素光线投射、Amanatides Woo 算法、光线步进穿墙漏洞、体素精确拾取、体素硬阴影、3D 网格光线遍历、像素体素渲染
