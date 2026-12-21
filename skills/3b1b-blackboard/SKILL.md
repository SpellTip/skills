---
name: 3b1b-blackboard
description: "Direct 3Blue1Brown (Manim) style Remotion math & algorithm explainers on a matte #0B0E14 blackboard with progressive stroke-dashoffset drawing and semantic symbol-to-geometry color mapping. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: 3blue1brown style, manim style remotion, blackboard math animation, algorithm explainer video, 3Blue1Brown风格, Manim风格, 数学动画."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "904"
  chapter: "video"
  capability: "manim-palette-and-stroke-timing-generator"
  demo: "https://spelltip.com/en/spell/3b1b-blackboard"
  repository: "https://github.com/SpellTip/skills"
---

# 3B1B Blackboard (黑板数学推演风 / 3B1B 黒板数理演出)

Teaching math or algorithms with static diagrams? Draw vector strokes progressively on a matte blackboard with color-coded symbol-to-geometry mapping.

> **Capability**: Outputs verified Manim/3Blue1Brown semantic color tokens, strictly non-overlapping write->morph->highlight frame schedules, and smooth SVG stroke-dashoffset formulas.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/3b1b-blackboard](https://spelltip.com/en/spell/3b1b-blackboard)

## When to Use This Skill

- User asks for "3Blue1Brown / Manim style animation in Remotion", "algorithm or math explainer on dark blackboard", or "progressive SVG stroke drawing with color-coded equations".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --steps 4 --fps 30 --palette manim
node scripts/generate.mjs --steps 5 --fps 60 --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Every geometric axis, curve, and vector MUST reveal via progressive `stroke-dashoffset` drawing rather than opacity fades.
2. Bind each equation variable (`y`, `θ`, `det(A)`) to the exact same semantic Manim hex color as its matching geometric element.
3. Stage causal steps sequentially with brief comprehension pauses (`>= 0.3s`) so no two major concepts animate on top of each other.

## Common Pitfalls to Avoid

- Using bright white grids behind equations creates visual noise — keep coordinate gridlines at <= 14% opacity.
- Coloring geometry and formula symbols with mismatched hues breaks the instantaneous visual intuition that defines 3B1B.

## Verification Checklist

- [ ] All Manim accent hues pass >= 7:1 contrast against the `#0B0E14` matte blackboard.
- [ ] Generated step windows are strictly sequential with zero overlapping primary animations.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/3b1b-blackboard
