---
name: metaballs
description: "Create Dynamic Island-style liquid merging bridges between UI pills, loaders, and icons using calibrated SVG gooey alpha-threshold filters or smooth-min (smin) SDF fields. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: metaballs, gooey effect, liquid merge, dynamic island merge, 融球液桥, 灵动岛融合, 黏液效果."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "218"
  chapter: "visual"
  capability: "svg-filter-and-sdf-generator"
  demo: "https://spelltip.com/en/spell/metaballs"
  repository: "https://github.com/SpellTip/skills"
---

# Metaballs (融球液桥 / メタボール)

How Apple’s Dynamic Island stretches into a liquid bridge before two pills even touch: Metaballs.

> **Capability**: Generates calibrated SVG gooey filters (feGaussianBlur + feColorMatrix alpha threshold) plus polynomial smooth-min (smin) SDF code for Canvas/GLSL.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/metaballs](https://spelltip.com/en/spell/metaballs)

## When to Use This Skill

- Detaching or merging pills, FAB sub-buttons, or Dynamic Island indicators need organic liquid tension bridges instead of hard overlapping circles.
- User asks for "Dynamic Island merge", "gooey SVG filter", "liquid blobs", or "metaballs".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --preset pill-merge --format svg-css
node scripts/generate.mjs --blur 10 --slope 20 --offset -8 --format svg-css
node scripts/generate.mjs --format glsl
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Use an SVG filter chain (`feGaussianBlur` -> `feColorMatrix` alpha gain `slope * A + offset` -> `feComposite operator="atop"`) so blurred alpha sums cross a crisp threshold while sharp foreground labels remain unblurred.
2. Keep the alpha threshold ratio around `offset ≈ -0.4 * slope` (e.g. `18 -7` or `22 -9`) so silhouettes stay sharp without eroding shape diameter.
3. Never apply the blur+threshold filter directly to text labels — composite crisp text in a sibling layer above the gooey silhouette layer.

## Common Pitfalls to Avoid

- Applying `filter: url(#gooey)` to the container that also holds text turns icons and typography into unreadable melted blobs.
- Default SVG filter bounds (`x="-10%" width="120%"`) clip wide blur radii — expand filter region to `-30% / 160%`.

## Verification Checklist

- [ ] Drag or animate two shapes apart: a smooth concave neck forms, stretches, and snaps cleanly with zero stair-stepped alpha halo.
- [ ] Text inside each pill remains crisp 1:1 subpixel typography.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/metaballs
