---
name: squircle
description: "Replace standard circular CSS border-radius with G2-continuous iOS-grade squircle silhouettes using superellipse math, progressive CSS corner-shape, and SVG mask fallbacks. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: superellipse, ios continuous corners, smooth rounded corners, corner smoothing, 超椭圆圆角, 图标圆角像接上去, 方形转弯太突然."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "217"
  chapter: "visual"
  capability: "geometry-css-svg-generator"
  demo: "https://spelltip.com/en/spell/squircle"
  repository: "https://github.com/SpellTip/skills"
---

# Squircle (超椭圆圆角 / スーパー楕円)

Stop asking AI for “softer corners”—Apple’s seamless icon shape is called a Squircle.

> **Capability**: Computes exact superellipse (|x/a|^n + |y/b|^n = 1) SVG paths, native CSS corner-shape rules, and universal @supports SVG mask fallbacks.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/squircle](https://spelltip.com/en/spell/squircle)

## When to Use This Skill

- App icons, avatars, dock tiles, or hero cards look subtly "pinched" where flat sides meet circular border-radius arcs.
- User asks for "iOS rounded corners", "smoother corners", "Apple icon shape", or "superellipse".
- Nested squircle surfaces need mathematically concentric inner corners.

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --exponent 4.2 --radius 32 --format css
node scripts/generate.mjs --width 240 --height 160 --exponent 4.6 --format svg
node scripts/generate.mjs --exponent 4.5 --steps 96 --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Maintain G2 curvature continuity using a superellipse exponent `n` in `[4.0, 5.0]` (default `4.2`–`4.5`) so curvature ramps smoothly from `0` instead of jumping to `1/r`.
2. Ship progressive enhancement: emit native `corner-shape: squircle` / `superellipse(...)` paired with an `@supports not (corner-shape: squircle)` SVG `mask-image` fallback.
3. Preserve concentric inner spacing (`r_inner = max(0, r_outer - padding)`) when nesting squircles.
4. Match SVG `viewBox` aspect ratio to the target element when generating non-square cards so corners do not distort.

## Common Pitfalls to Avoid

- Using a square 1:1 `mask-image` stretched via `mask-size: 100% 100%` on wide rectangles warps vertical and horizontal corner curvature — always pass `--width` and `--height` matching the card ratio.
- Clip-pathing an element clips its `box-shadow`; place outer shadows on an unclipped wrapper or use `filter: drop-shadow(...)`.

## Verification Checklist

- [ ] Inspect corner tangent transitions at 4x zoom: no visible crease where straight edges bend.
- [ ] Verify fallback rendering in browsers without `corner-shape` support.
- [ ] Confirm shadows and focus outlines remain visible outside the masked boundary.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/squircle
