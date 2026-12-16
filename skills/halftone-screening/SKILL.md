---
name: halftone-screening
description: "Generate crisp rotated Halftone Screening dot lattices (45deg newsprint or dual-angle Risograph) with area-preserving r = rMax * sqrt(1 - L) scaling across SVG, GLSL, and TypeScript Canvas. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: halftone screening, halftone dots shader, 45 degree halftone pattern, risograph halftone effect, 半调网点, 报纸网点效果, Risograph 半调."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "210"
  chapter: "visual"
  capability: "halftone-screen-generator"
  demo: "https://spelltip.com/en/spell/halftone-screening"
  repository: "https://github.com/SpellTip/skills"
---

# Halftone Screening (半调网点 / ハーフトーン網点)

Keep dot pitch and 45° screen angle locked while scaling each circle’s radius by √(1 - L) so pure ink reproduces continuous sculpted shading.

> **Capability**: Generates rotated area-preserving halftone dot screens (r = rMax * sqrt(1 - L)) as vector SVG plates, GLSL smoothstep fragment shaders, and TypeScript Canvas renderers.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/halftone-screening](https://spelltip.com/en/spell/halftone-screening)

## When to Use This Skill

- Hard 1-bit thresholding destroys midtones or square dithering looks too digital instead of tactile newsprint / comic / Risograph dots.
- User asks for "halftone screening", "45-degree halftone dots", "SVG halftone gradient", or "GLSL halftone shader".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --angle 45 --pitch 8 --ink "#151412" --paper "#EFE9DB" --format svg
node scripts/generate.mjs --angle 45 --pitch 7.5 --format glsl
node scripts/generate.mjs --format ts --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Rotate the sampling lattice off-axis (typically `45°` for single-ink monochrome, or offset a second screen by `30°` such as `15° + 45°` for Risograph) to suppress orthogonal grid visibility and moiré.
2. Compute dot radius using the square-root area law `r = rMax * Math.sqrt(clamp(1 - lum, 0, 1))` so circular ink coverage `πr²` scales linearly with darkness.
3. Set `rMax ≈ 0.65–0.70 * pitch` so deep shadows merge cleanly toward solid ink while midtones remain cleanly separated.

## Common Pitfalls to Avoid

- Scaling dot radius linearly (`r = rMax * (1 - lum)`) makes 50% gray cover only 25% ink area (`0.5²`), washing out midtones.
- Using an unrotated `0°` screen emphasizes rigid horizontal/vertical rows that distract the eye.

## Verification Checklist

- [ ] Verify generated SVG contains rotated `<circle>` elements whose radii strictly increase with darkness via `sqrt(1 - L)` and generated GLSL formats float literals validly.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/halftone-screening
