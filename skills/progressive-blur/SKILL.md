---
name: progressive-blur
description: "Eliminate hard horizontal blur seams on sticky headers, floating footers, and scrollable overlays using staggered exponential progressive blur mask layers. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: progressive blur, variable blur, feathered backdrop blur, hard blur seam, 渐进式模糊, 渐变模糊, 虚化边界像切了一刀."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "207"
  chapter: "visual"
  capability: "css-html-react-generator"
  demo: "https://spelltip.com/en/spell/progressive-blur"
  repository: "https://github.com/SpellTip/skills"
---

# Progressive Blur (渐进式模糊 / プログレッシブブラー)

Ramp backdrop blur radius smoothly from 0px into full defocus so scroll headers dissolve without a razor seam.

> **Capability**: Generates multi-layer staggered mask-image + exponential backdrop-filter blur ramps (0px -> maxBlur) for top/bottom/left/right scroll edges with zero hard seam.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/progressive-blur](https://spelltip.com/en/spell/progressive-blur)

## When to Use This Skill

- A sticky translucent header or bottom dock with a single `backdrop-filter: blur(16px)` shows a sharp rectangular cut line where scrolling text enters.
- User asks for "iOS feathered header blur", "gradient blur", "progressive blur", or "soft scroll fade".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --direction top --height 84 --max-blur 20 --layers 6
node scripts/generate.mjs --direction bottom --height 96 --max-blur 24 --format react
node scripts/generate.mjs --layers 6 --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Stack `4–6` overlapping `position: absolute; inset: 0` layers with an exponential blur curve `blur_i = maxBlur * ((i + 1) / N)^1.85` (never linear steps, which band visually).
2. Pair each layer with a staggered overlapping `mask-image: linear-gradient(...)` ramp and `pointer-events: none` so clicks pass cleanly through the feathered overhang.
3. Top off with a subtle matching scrim gradient (`rgba(..., scrimAlpha) -> transparent`) to preserve foreground header legibility over busy imagery.

## Common Pitfalls to Avoid

- Using more than 6–8 stacked `backdrop-filter` layers degrades mobile GPU frame rates rapidly.
- Leaving `pointer-events: auto` on the feathered overhang blocks clicks on scrolled content right below the navbar.

## Verification Checklist

- [ ] Scroll high-contrast headlines through the header edge: text transitions continuously from razor-sharp to softly blurred with zero hard border.
- [ ] Verify interactive buttons underneath the lower half of the fade remain clickable.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/progressive-blur
