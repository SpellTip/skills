---
name: optical-alignment
description: "Fix icons, play triangles, circular badges, and typography that are mathematically centered yet look visually off-balance using centroid and overshoot offsets. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: play button looks off center, optical alignment, visual balance, ink centroid, 视觉居中, 视觉对齐, 播放键看起来偏左."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "216"
  chapter: "visual"
  capability: "geometry-calculator"
  demo: "https://spelltip.com/en/spell/optical-alignment"
  repository: "https://github.com/SpellTip/skills"
---

# Optical Alignment (视觉居中 / 視覚補正)

Play icon ▶ mathematically centered yet still looks off? Ask AI for Optical Alignment.

> **Capability**: Computes exact optical vs. geometric centroid offsets for play triangles, chevrons, circular overshoot, and icon/cap-height alignment.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/optical-alignment](https://spelltip.com/en/spell/optical-alignment)

## When to Use This Skill

- A play button triangle inside a circle looks shifted left even with `display: flex; align-items: center; justify-content: center`.
- Circles and triangles next to squares of identical height look smaller (missing optical overshoot).
- Icons beside uppercase or body text sit slightly below or above the optical cap-height centerline.

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --shape play-triangle --size 48
node scripts/generate.mjs --shape circle-vs-square --size 24
node scripts/generate.mjs --shape cap-height-icon --font-size 16 --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Shift right-pointing equilateral play triangles by `+(width / 12)` (`≈ +8.33%` of icon width, or `+4–6%` of circular button diameter) so visual mass centers on the triangle centroid (`x = 1/3 w`) instead of bounding-box midpoint (`x = 1/2 w`).
2. Apply `+3%` to `+5%` optical overshoot to circular/pointed glyphs and icons paired beside flat-edged squares so perceived heights match.
3. Align inline icons to cap-height / x-height center rather than full line-height box midpoint.

## Common Pitfalls to Avoid

- Using arbitrary pixel nudges (`margin-left: 3px`) instead of proportional `em`/`%` transforms breaks when the button scales.
- Forgetting RTL layouts: use logical properties or flip horizontal optical offsets under `[dir="rtl"]`.

## Verification Checklist

- [ ] Squint-test or blur the button at 1x and 2x zoom: the play icon feels dead-center inside its container.
- [ ] Place a circle, triangle, and square icon side-by-side in a toolbar: all three read as equal visual size.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/optical-alignment
