---
name: bayer-dithering
description: "Generate crisp 1-bit or palette-quantized ordered Bayer dithering (2×2, 4×4, 8×8 matrices) as SVG/CSS patterns, Canvas 2D ImageData filters, or WebGL GLSL shaders. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: ordered dithering, 1-bit shading, pixel gradient banding, retro mac dither, 拜耳有序抖动, 黑白渐变断层, 像素月亮没有层次."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "209"
  chapter: "visual"
  capability: "matrix-shader-svg-generator"
  demo: "https://spelltip.com/en/spell/bayer-dithering"
  repository: "https://github.com/SpellTip/skills"
---

# Bayer Dithering (拜耳有序抖动 / ベイヤーディザリング)

How Obra Dinn and Playdate shade lush gradients with just two colors: a 4×4 Bayer Dithering matrix.

> **Capability**: Recursively generates normalized 2×2, 4×4, or 8×8 Bayer threshold matrices plus ready-to-use SVG patterns, Canvas 2D TypeScript helpers, and GLSL fragment shaders.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/bayer-dithering](https://spelltip.com/en/spell/bayer-dithering)

## When to Use This Skill

- Replacing smooth gradients or blurry shadows with crisp Obra-Dinn / Playdate / Macintosh 1-bit halftone stipple textures.
- Quantizing images or Canvas frames into a strict 2-color or 3-color palette without muddy gray banding or flickering random noise.
- Need exact recursive Bayer threshold matrices (`M2`, `M4`, `M8`) for CSS, Canvas, or GLSL.

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --order 4 --format ts
node scripts/generate.mjs --order 4 --intensity 0.35 --fg "#E6E2D3" --bg "#10100F" --format svg
node scripts/generate.mjs --order 8 --format glsl
node scripts/generate.mjs --order 4 --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Compute the matrix recursively via $M_{2n} = \begin{bmatrix} 4M_n & 4M_n + 2 \\ 4M_n + 3 & 4M_n + 1 \end{bmatrix}$ and normalize by `N*N` (centered `(v + 0.5) / N^2` or `v / N^2`).
2. Sample thresholds strictly by integer screen/pixel coordinates `((x % N) + N) % N` so patterns stay temporally stable with zero shimmer during motion.
3. Render scaled pixel blocks with `image-rendering: pixelated` and integer `pixelSize` to prevent blurry subpixel interpolation.

## Common Pitfalls to Avoid

- Applying `Math.random()` noise per frame produces TV static flicker instead of structured ordered dithering.
- Forgetting perceptual luminance weighting (`0.299R + 0.587G + 0.114B`) washes out greens and over-darkens blues.

## Verification Checklist

- [ ] Sweep luminance from `0.0` to `1.0`: transitions step smoothly through `N*N + 1` uniform spatial stipple patterns.
- [ ] Scroll or animate behind the dither layer: pixels stay razor-sharp with no temporal flicker.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/bayer-dithering
