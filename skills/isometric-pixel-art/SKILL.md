---
name: isometric-pixel-art
description: "Transform a flat 2D top-down pixel tilemap into crisp 2:1 dimetric 3D Isometric Pixel Art with zero 30° jaggies, exact screen-to-tile inverse picking, Painter Algorithm (tx + ty, tz) depth sorting, and 3-value directional shading with a 1px bright inner Y-ridge. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: isometric pixel art, 2d to 3d pixel art, 2:1 dimetric projection, isometric tilemap, 等距像素画, 2D转3D像素, 2:1像素斜率."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "141"
  chapter: "game-feel"
  capability: "isometric-pixel-generator"
  demo: "https://spelltip.com/en/spell/isometric-pixel-art"
  repository: "https://github.com/SpellTip/skills"
---

# Isometric Pixel Art (等距像素画 / 等角ピクセルアート)

Want a flat 2D pixel map to rise into crisp 3D without blurry 30° jaggies? Transform it with 2:1 Isometric Pixel Art.

> **Capability**: Audits 2:1 dimetric pixel edges vs. 30° floating-point jaggies, computes exact integer projection, inverse mouse-picking & Painter Algorithm sort order, and exports TypeScript/Canvas, Unity C#, Godot GDScript, or crisp pixel-art SVG dioramas.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/isometric-pixel-art](https://spelltip.com/en/spell/isometric-pixel-art)

## When to Use This Skill

- User wants to transform a flat 2D pixel tilemap into a 3D isometric pixel diorama, tactical RPG grid, or miniature pixel scene without 30° blurry jaggies or sprite depth-clipping bugs.
- User asks for "isometric pixel art", "2d to 3d pixel art", "2:1 dimetric projection", "isometric tile picking", "painter algorithm sort", or "pixel art jaggies fix".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --tile-width 24 --elev-height 10 --format report
node scripts/generate.mjs --tile-width 32 --format ts
node scripts/generate.mjs --tile-width 24 --format unity
node scripts/generate.mjs --tile-width 24 --format godot
node scripts/generate.mjs --preset keep --format svg > keep.svg
node scripts/generate.mjs --tile-width 24 --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Lock diagonal tile edges to an exact **2:1 integer step** (`2px horizontal per 1px vertical`, `arctan(0.5) ≈ 26.565°`, `tileW = 4k`, `tileH = 2k`) instead of mathematical `30°` floats, eliminating irregular `2-1-2-2-1` pixel jaggies.
2. Disable interpolation everywhere (`ctx.imageSmoothingEnabled = false`, `image-rendering: pixelated`) and upscale the offscreen logical pixel buffer only by **exact integer factors** (`2×`, `3×`, `4×`).
3. Project grid coordinates with `sx = originX + (tx - ty) * (tileW / 2)`, `sy = originY + (tx + ty) * (tileH / 2) - tz * elevH`, and invert with front-to-back elevated hit-testing so mouse picking hits tall towers accurately.
4. Sort all blocks and moving characters in one shared render queue using **Painter’s Algorithm** key `(tx + ty)` ascending then `tz` ascending, and paint **3-value face shading** + a **1px bright inner Y-ridge** + dark outer contour.

## Common Pitfalls to Avoid

- Using `Math.cos(Math.PI / 6)` (~0.866) on a low-resolution canvas creates uneven stair-step runs (`2-1-2-2-1`) and anti-aliased seams between neighboring tiles.
- Using odd or non-multiple-of-4 tile widths breaks symmetric 2px apex alignment and leaves 1px cracks or overlaps when tiling diamonds.
- Drawing characters in a separate pass from terrain tiles causes units to pop in front of foreground towers or vanish behind flat ground.

## Verification Checklist

- [ ] Run `node scripts/generate.mjs --tile-width 24 --json` and confirm `audit.dimetricJaggyTransitions === 0`, `audit.true30JaggyTransitions > 0`, and `geometry.isAirtightTessellation === true`.
- [ ] Inspect a rendered diagonal edge at 4× zoom: every run is a uniform `2-2-2-2` staircase with zero blurry half-alpha pixels and zero occlusion clipping around tall towers.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/isometric-pixel-art
