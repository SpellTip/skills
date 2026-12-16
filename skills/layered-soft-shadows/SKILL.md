---
name: layered-soft-shadows
description: "Generate physically grounded 4–6 layer geometric tinted CSS box-shadow stacks (tight contact umbra + expanding negative-spread penumbra) in CSS, Tailwind CSS v4, or multi-elevation tokens. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: layered soft shadows, smooth css box-shadow, multi layer css shadow, josh comeau shadows, 多层柔和阴影, 柔和 CSS 阴影, 多层 box-shadow."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "205"
  chapter: "visual"
  capability: "layered-css-shadow-generator"
  demo: "https://spelltip.com/en/spell/layered-soft-shadows"
  repository: "https://github.com/SpellTip/skills"
---

# Layered Soft Shadows (多层柔和阴影 / レイヤード・ソフトシャドウ)

Stack a tight contact umbra with geometrically expanding tinted penumbra layers so floating cards feel truly elevated instead of stuck on black paper.

> **Capability**: Computes geometrically progressive (2^n) multi-layer tinted CSS box-shadow stacks with tight contact umbra and negative-spread penumbra in CSS, Tailwind v4, and elevation token scales.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/layered-soft-shadows](https://spelltip.com/en/spell/layered-soft-shadows)

## When to Use This Skill

- Floating cards, popovers, or modals suffer from harsh single-layer black drop shadows or muddy gray blur halos.
- User asks for "layered soft shadows", "smooth CSS box-shadow", "Josh Comeau style elevation shadows", or tinted multi-layer card shadows.

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --layers 5 --elevation 18 --color 52,38,22 --format css
node scripts/generate.mjs --layers 5 --elevation 24 --color 28,36,54 --format tailwind
node scripts/generate.mjs --format tokens --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Combine a tight `1–2px` Layer 1 contact umbra (`0px` spread) with geometrically expanding (`~2ⁿ`) outer penumbra layers so the falloff profile follows a smooth exponential curve.
2. Apply progressive negative spread (`-0.5px` to `-7px`) on wide outer layers to eliminate muddy lateral bleed around card edges.
3. Tint shadow RGB toward the underlying surface hue (e.g. warm umber `52,38,22` on parchment or deep slate `24,32,48` on cool white) instead of neutral `0,0,0`.

## Common Pitfalls to Avoid

- Using a single large blur `box-shadow` detaches the card from the page without contact grounding, while a small blur looks like a hard cutout sticker.
- Using high per-layer alpha (`> 0.15`) across 5 stacked layers compounds into an opaque black puddle.

## Verification Checklist

- [ ] Verify generated CSS contains `layers` comma-separated `box-shadow` declarations with strictly increasing Y-offset and blur, non-positive outer spread, and custom tinted RGB.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/layered-soft-shadows
