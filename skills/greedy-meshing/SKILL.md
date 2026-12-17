---
name: greedy-meshing
description: "Slash voxel chunk quad and triangle counts by 80–90% using 6-axis Greedy Meshing with signed-material visibility masks, outward winding preservation, and atlas-safe UV tiling. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: greedy meshing, voxel mesh optimization, minecraft chunk meshing, merge coplanar voxel faces, 贪婪网格合并, 贪心网格, 体素网格优化."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "138"
  chapter: "game-feel"
  capability: "voxel-mesh-optimizer"
  demo: "https://spelltip.com/en/spell/greedy-meshing"
  repository: "https://github.com/SpellTip/skills"
---

# Greedy Meshing (贪婪网格合并 / グリーディメッシング)

Cut voxel chunk triangle counts by 80–90% by merging coplanar same-material faces into maximal w × h quads—Greedy Meshing.

> **Capability**: Runs real 6-axis Naive Face Culling vs. Greedy Meshing on architectural/parametric voxel chunks, verifies exact surface-area conservation, and generates production Three.js TS, Unity C#, and Godot 4 mesh builders.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/greedy-meshing](https://spelltip.com/en/spell/greedy-meshing)

## When to Use This Skill

- Voxel terrain, blocky buildings, or procedural chunks emit thousands of 1×1 micro-quads across flat surfaces and choke GPU vertex throughput.
- User asks for "Minecraft chunk meshing", "greedy meshing algorithm", "merge coplanar voxel faces", or "0fps voxel optimization".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --preset citadel --format report
node scripts/generate.mjs --preset arch --format three-ts
node scripts/generate.mjs --preset hollow-box --size 16 --format unity
node scripts/generate.mjs --preset terrace --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Sweep all 3 axes (`d = 0, 1, 2`) with cyclic orthogonal axes `(u, v) = ((d + 1) % 3, (d + 2) % 3)` and store a **signed material ID** (`+mat` for `+d` normal, `-mat` for `-d` normal, `0` for interior/air) so opposing normals and different materials NEVER merge.
2. Preserve exact outward winding order on every emitted quad: swap the two spanning edge vectors whenever `maskValue < 0` (adjusting clockwise vs. counter-clockwise for Y-up left-handed Unity vs. right-handed Three.js / Godot).
3. Verify exact surface-area conservation: `sum(w * h)` over all greedy quads MUST strictly equal the total exposed naive `1×1` face count.
4. Never linearly interpolate merged `(w × h)` quads directly across a packed sprite atlas cell — assign raw UV spans `(0..w, 0..h)` and wrap via `fract(uv)` into a `Texture2DArray` (or custom sub-rect shader).

## Common Pitfalls to Avoid

- Storing unsigned booleans or unsigned material IDs in the 2D slice mask merges adjacent `+d` and `-d` faces across thin walls, flipping normals inside-out.
- Merging quads with differing per-vertex ambient occlusion (AO) or lighting values causes diagonal shading artifacts unless light/AO states are packed into the mask key.
- Forgetting to clear consumed `[w × h]` cells in the 2D mask emits overlapping duplicate triangles and causes Z-fighting.

## Verification Checklist

- [ ] Run `node scripts/generate.mjs --preset citadel --json` and confirm `metrics.areaConserved === true` and `metrics.reductionPct >= 80`.
- [ ] Inspect generated mesh in wireframe + back-face culling enabled: zero missing walls, zero inverted normals, zero overlapping coplanar faces.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/greedy-meshing
