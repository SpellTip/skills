---
name: voxelization
description: "Bake multi-layer 2D stacked pixel slices into a single 1-draw-call 3D voxel mesh with extruded solid walls, 6-neighbor hidden-face culling, and true 3D lighting. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: voxelization, 2d slices to 3d voxel, sprite stack to 3d mesh, reduce draw calls, 体素化, 2D切片转3D体素, 精灵堆叠优化."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "140"
  chapter: "game-feel"
  capability: "voxel-mesh-baker"
  demo: "https://spelltip.com/en/spell/voxelization"
  repository: "https://github.com/SpellTip/skills"
---

# Voxelization (体素化 / ボクセル化)

2D stacked layers tearing at low angles and burning GPU draw calls? Tell AI to bake them with Voxelization.

> **Capability**: Bakes 2D stacked pixel slices (coupe/keep/ship) or Wavefront .obj meshes into a single 6-neighbor hidden-face-culled 3D voxel mesh, benchmarking draw-call (-92%) and overdraw reductions while exporting TS/Three.js, Unity C#, Godot GDScript, or baked .obj geometry.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/voxelization](https://spelltip.com/en/spell/voxelization)

## When to Use This Skill

- User wants to convert 2D stacked pixel slices (Sprite Stacking) into a true 3D voxel mesh to slash draw calls, eliminate overdraw, remove low-angle gaps, and enable 3D lighting.
- User asks for "voxelization", "2d slices to 3d voxel", "sprite stack to 3d mesh", "voxel baking", or "mesh to voxel converter".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --preset coupe --format report
node scripts/generate.mjs --preset keep --format ts
node scripts/generate.mjs --preset ship --format unity
node scripts/generate.mjs --preset coupe --format obj > coupe.obj
node scripts/generate.mjs --obj ./model.obj --resolution 16 --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Pack all horizontal 2D pixel layers into a contiguous 3D occupancy array (`Uint8Array[y * sz * sx + z * sx + x]`) so every occupied pixel extrudes into a real 3D unit cube with zero air gaps at low camera angles.
2. Always run **6-neighbor hidden-face culling** (`±X, ±Y, ±Z`) during baking — only emit a face when the adjacent cell is empty, deleting ~80%–90% of invisible interior polygons before upload.
3. Upload the baked surface into **1 static vertex buffer** (1 draw call) instead of rendering `N` stacked 2D sprite quads per frame, collapsing `12–14` draws and `4×–7×` overdraw down to `1` draw call and `1.0×` overdraw.
4. Assign crisp axis-aligned 3D face normals so directional lighting, contact shadows, and emissive materials work cleanly from any camera angle (optionally chaining **Greedy Meshing** to merge coplanar same-material quads).

## Common Pitfalls to Avoid

- Rendering flat 2D slices at runtime with low camera pitch splits layers into floating cards and multiplies fragment overdraw by the layer count.
- Emitting all 6 cube faces for every solid voxel without neighbor culling bloats vertex count by 6×–8× with completely invisible internal geometry.
- When voxelizing external 3D .obj meshes, naive center-point tests drop thin struts and global XOR cancels overlapping closed sub-parts; always use symmetric 13-axis SAT bounds and per-part XOR fill.

## Verification Checklist

- [ ] Run `node scripts/generate.mjs --preset coupe --json` and confirm `metrics.bakedDraws === 1`, `metrics.drawReductionPct >= 90`, and `metrics.hiddenFaceCulledPct >= 80`.
- [ ] Inspect the baked 3D mesh at low camera pitch (~9°): zero inter-slice gaps, solid extruded walls, and crisp directional shading.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/voxelization
