---
name: isometric-technical-drawing
description: "Generate crisp, dependency-free plain-SVG isometric technical drawings (30-degree equal-scale projection, ISO 128 3-tier line weights, dashed hidden edges, 1:sqrt(3) cylinder ellipses, Painter Algorithm depth sorting, exploded Z-stacks, and animated data-reactive conduits). Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: isometric technical drawing, isometric projection svg, axonometric diagram, plain svg 3d schematic, 等轴测技术制图, 等轴测投影, 纯 SVG 3D 架构图."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "240"
  chapter: "visual"
  capability: "isometric-plain-svg-generator"
  demo: "https://spelltip.com/en/spell/isometric-technical-drawing"
  repository: "https://github.com/SpellTip/skills"
---

# Isometric Technical Drawing (等轴测技术制图 / 等角投影テクニカル図面)

Skip WebGL bloat—project 3D schematics into plain SVG along 30° equal-scale axes with ISO line weights, hidden edges, and live data reactivity.

> **Capability**: Projects 3D prisms, true 1:sqrt(3) isometric cylinders, axis-aligned conduits, and ISO dimension calipers into standalone plain SVG with Painter Algorithm depth sorting, 3-tier ISO 128 line weights, optional Z-axis exploded views, and CSS/data-reactive animation hooks.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/isometric-technical-drawing](https://spelltip.com/en/spell/isometric-technical-drawing)

## When to Use This Skill

- User asks for an "isometric technical drawing", "plain SVG 3D architecture diagram", "hardware blueprint / exploded view without Three.js", or "data-reactive animated isometric SVG schematic".
- Architecture or hardware schematics look flat in 2D boxes or bloated when built with Three.js/WebGL instead of crisp inspectable vector SVG.

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --preset pipeline --load 72 --animate
node scripts/generate.mjs --preset stack --explode 1 --theme blueprint
node scripts/generate.mjs --preset pipeline --load 85 --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Use exact 30-degree equal-scale isometric projection: `sx = cx + (x - y) * cos(30deg)`, `sy = cy + (x + y) * sin(30deg) - z` (`1:1:1` axis scale, zero vanishing-point distortion).
2. Render horizontal cylinders with true isometric ellipse ratio `ry / rx = 1 / sqrt(3)` (~`0.57735`), never arbitrary squashed circles.
3. Sort primitives back-to-front via Painter Algorithm (`depth = x_mid + y_mid + z_mid`) inside semantic `<g data-part="...">` groups so layers never occlude incorrectly.
4. Enforce 3-tier ISO 128 line weights: thick outer 6-vertex silhouette (`1.6–1.8px`), medium interior Y-creases (`0.95px`), and thin dashed hidden back edges (`0.85px`, `3 3`), paired with directional 3-tone fills and axis-aligned calipers.
5. Keep output 100% plain SVG with zero WebGL/Three.js dependencies so live metrics and CSS/JS animations can drive heights, exploded Z-offsets, and conduit flow pulses directly.

## Common Pitfalls to Avoid

- Applying CSS `perspective` or arbitrary 45-degree oblique shear breaks parallel alignment and destroys technical blueprint precision.
- Drawing every edge at the same `1px` weight flattens silhouettes and makes interior creases indistinguishable from outer contours.
- Omitting back-to-front depth sorting causes rear pipes or lower wafers to bleed over foreground housings when heights react to live data.

## Verification Checklist

- [ ] Run `node scripts/generate.mjs --preset pipeline --load 72 --animate` and verify valid `<svg xmlns="http://www.w3.org/2000/svg">` with `data-part` groups, `stroke-dasharray`, true `0.577` ellipse ratios, and `@keyframes` flow animation.
- [ ] Run `node scripts/generate.mjs --preset stack --explode 1 --json` and verify exact `cos30`, `sin30`, `ellipseRatio` (~0.57735), and sorted primitive metadata.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/isometric-technical-drawing
