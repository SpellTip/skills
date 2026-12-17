---
name: voxel-dda-raycasting
description: "Traverse 3D voxel grids with zero skipped thin walls, exact free face normals, and secondary hard-shadow rays using Amanatides & Woo 3D DDA instead of fixed-step raymarching. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: voxel dda raycasting, amanatides woo dda, 3d voxel traversal, fixed step raymarching skips thin walls, 体素 DDA 光线步进, 体素光线投射, Amanatides Woo 算法."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "139"
  chapter: "game-feel"
  capability: "voxel-dda-raycaster-and-tracer"
  demo: "https://spelltip.com/en/spell/voxel-dda-raycasting"
  repository: "https://github.com/SpellTip/skills"
---

# Voxel DDA Raycasting (体素 DDA 光线步进 / ボクセルDDAレイキャスティング)

Fixed-step voxel raymarching punching holes through 1-voxel walls and wobbling on normals? Traverse exact grid boundaries with 3D Amanatides & Woo DDA.

> **Capability**: Executes real 3D Amanatides & Woo Voxel DDA traversal vs. naive fixed-step raymarching to detect thin-wall leaks, exact face normals, and step counts, and emits production TS, GLSL, WGSL, and Unity C# voxel DDA raycasters.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/voxel-dda-raycasting](https://spelltip.com/en/spell/voxel-dda-raycasting)

## When to Use This Skill

- Fixed-step voxel raymarching skips 1-voxel thin walls/pillars, suffers banded normal chatter, or wastes iterations marching through empty air.
- User asks for "voxel DDA raycasting", "Amanatides and Woo 3D grid traversal", "Minecraft block picking raycast", or "Teardown-style voxel shadow rays".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --origin 15.2,3.4,17.8 --dir -0.61,0,-0.792 --fixed-step 0.68 --engine ts
node scripts/generate.mjs --origin 15.2,3.4,17.8 --dir -0.61,0,-0.792 --engine glsl
node scripts/generate.mjs --origin 15.2,3.4,17.8 --dir -0.61,0,-0.792 --engine wgsl --json
node scripts/generate.mjs --engine unity
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Intersect the ray with the voxel volume AABB `[0, GX] × [0, GY] × [0, GZ]` first so exterior empty space is skipped in O(1) and `entryAxis` provides the exact normal when the boundary cell itself is solid.
2. Initialize `step = sign(dir)`, `tDelta = abs(1 / dir)` (guarding `|dir| <= 1e-8` with `Infinity` / `1e30`), and `tMax = ((step > 0 ? cell + 1 : cell) - startPos) / dir`.
3. Advance strictly one axis per iteration (whichever of `tMaxX`, `tMaxY`, `tMaxZ` is smallest) and record `hitAxis` so the outward surface normal is exact (`-step` on `hitAxis`) at zero extra cost.
4. Offset secondary DDA shadow ray origins by `hitPos + normal * 0.003` and early-out when `dot(normal, sunDir) <= 0` to prevent self-shadow acne.

## Common Pitfalls to Avoid

- Using fixed-step `t += dt` raymarching skips thin 1-voxel walls/pillars whenever ray chord length `< dt`, leaks shadows through solid walls, and forces inaccurate normal guessing.
- Forgetting to guard zero direction components (`dir.x === 0`) creates `NaN` in `tDelta` / `tMax` and breaks axis-aligned rays.
- Starting a shadow ray directly at `hitPos` without a small normal bias (`+ normal * 0.003`) causes immediate self-intersection acne on sunlit faces.

## Verification Checklist

- [ ] Trace grazing diagonal rays across a 1-voxel pillar and 1-voxel wall: confirm DDA reports 0 skipped solid cells while fixed-step (`dt = 0.68`) leaks.
- [ ] Verify every hit returns a unit axis-aligned normal (`±X`, `±Y`, `±Z`) opposing the entered face and secondary shadow rays clear self-intersection.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/voxel-dda-raycasting
