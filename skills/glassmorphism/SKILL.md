---
name: glassmorphism
description: "Craft crisp, readable frosted Glassmorphism surfaces with directional translucent fill, boosted backdrop saturation, specular rim lighting, and graceful fallback when backdrop-filter is unavailable. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: frosted glass, translucent card, backdrop blur, apple vision ui, 毛玻璃, 毛玻璃效果 CSS, 毛玻璃拟态."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "007"
  chapter: "styles"
  capability: "optical-surface-css-generator"
  demo: "https://spelltip.com/en/spell/glassmorphism"
  repository: "https://github.com/SpellTip/skills"
---

# Glassmorphism (毛玻璃拟态 / グラスモーフィズム)

Why AI’s “frosted glass” always looks muddy gray—real Apple glass takes 4 coupled rules called Glassmorphism.

> **Capability**: Generates calibrated frosted Glassmorphism CSS (directional translucent gradient + backdrop-filter blur/saturate + top specular rim + @supports fallback).
> **Interactive Sandbox**: [https://spelltip.com/en/spell/glassmorphism](https://spelltip.com/en/spell/glassmorphism)

## When to Use This Skill

- A translucent card over photography or color orbs looks muddy gray instead of crisp frosted glass.
- User asks for "frosted glass card", "macOS vibrancy surface", or "glassmorphism CSS".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --blur 18 --saturation 165 --fill-alpha 0.14 --rim-alpha 0.32
node scripts/generate.mjs --theme light --blur 20 --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Pair `backdrop-filter: blur(...)` with `saturate(150%–190%)` so blurred backgrounds stay rich and vibrant instead of turning chalky gray.
2. Define glass edges with a `1px` semi-transparent border + `inset 0 1px 0` top specular catch so layers separate cleanly over busy backdrops.
3. Include an `@supports not (backdrop-filter: blur(1px))` higher-opacity fallback so text stays legible everywhere.

## Common Pitfalls to Avoid

- Placing translucent glass over a solid monochrome background renders the blur invisible — glass needs colorful or textured depth behind it.
- Using low-contrast gray text over light glass fails WCAG readability.

## Verification Checklist

- [ ] Scroll high-contrast imagery behind the glass surface: edges stay defined and foreground labels remain >= 4.5:1 readable.
- [ ] Disable `backdrop-filter` in DevTools: fallback surface preserves readability cleanly.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/glassmorphism
