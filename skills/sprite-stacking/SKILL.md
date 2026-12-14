---
name: sprite-stacking
description: "Render crisp rotatable pseudo-3D pixel-art objects (Nium / Synthetik style) without WebGL by drawing stacked 2D horizontal slice sprites vertically offset along the camera tilt axis. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: sprite stacking, fake 3d pixel art, pseudo 3d pixel, 2.5d pixel art, 精灵堆叠, 像素伪3D, 像素伪3d."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "136"
  chapter: "game-feel"
  capability: "voxel-renderer-and-atlas-generator"
  demo: "https://spelltip.com/en/spell/sprite-stacking"
  repository: "https://github.com/SpellTip/skills"
---

# Sprite Stacking (精灵堆叠 / スプライトスタッキング)

How 2D pixel games pull off crisp, 360° rotatable fake-3D cars and towers without a single polygon—Sprite Stacking.

> **Capability**: Generates a complete Canvas 2D pseudo-3D Sprite Stacking renderer (vertical layer offset + per-slice rotation + nearest-neighbor crispness) and starter SVG slice sheets.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/sprite-stacking](https://spelltip.com/en/spell/sprite-stacking)

## When to Use This Skill

- Building a crisp top-down / oblique pixel-art game where vehicles, buildings, or props rotate smoothly in 360° with real 3D height without full 3D polygon modeling.
- User asks for "sprite stacking", "pseudo-3D pixel art", or "2D layered voxel renderer".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --slices 12 --size 16 --spacing 1.5 --format canvas-ts
node scripts/generate.mjs --preset crate --slices 10 --format svg-sheet
node scripts/generate.mjs --slices 12 --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Draw slices strictly bottom-to-top (`i = 0 .. slices - 1`), shifting each slice upward along screen Y by `i * sliceSpacing` BEFORE applying the object’s shared 2D rotation around its local center.
2. Disable bilinear smoothing (`ctx.imageSmoothingEnabled = false`) and snap draw coordinates/scale to crisp pixel ratios so rotating voxel edges stay razor-sharp.
3. Subtly shade lower slices slightly darker (`1.0 - (slices - 1 - i) * 0.03`) or bake top-slice highlights to communicate vertical elevation clearly.

## Common Pitfalls to Avoid

- Rotating the entire stack as one flat bitmap instead of rotating each individual slice around `(cx, cy - i * spacing)` makes the stack tilt sideways like a flat sticker instead of spinning in 3D.
- Leaving `imageSmoothingEnabled = true` smears rotated pixel slices into blurry mush.

## Verification Checklist

- [ ] Rotate `angleRad` continuously `0 -> 2π`: object spins cleanly in 360° with consistent vertical height and zero Z-fighting.
- [ ] Top face remains visible above side walls with crisp nearest-neighbor pixel silhouette.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/sprite-stacking
