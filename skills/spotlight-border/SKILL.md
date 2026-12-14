---
name: spotlight-border
description: "Implement Linear/Raycast-style cursor-tracked radial spotlight borders across card grids using CSS custom properties, masked 1px borders, and rAF-throttled pointer tracking. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: spotlight border, mouse tracking glow, linear card hover, vercel border glow, 光标聚光边框, 探照灯边框, 鼠标跟随发光边框."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "237"
  chapter: "visual"
  capability: "css-js-interaction-generator"
  demo: "https://spelltip.com/en/spell/spotlight-border"
  repository: "https://github.com/SpellTip/skills"
---

# Spotlight Border (光标聚光边框 / スポットライトボーダー)

Why Linear and Raycast card grids glow seamlessly across every neighboring border as your mouse glides by: Spotlight Border.

> **Capability**: Generates a GPU-composited cursor-tracked radial spotlight border with shared group proximity glow, rAF throttling, and reduced-motion/touch guards.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/spotlight-border](https://spelltip.com/en/spell/spotlight-border)

## When to Use This Skill

- A dark-mode card grid feels static on hover and needs subtle spatial proximity illumination along card borders.
- User asks for "Linear border glow on hover", "cursor light border", or "spotlight card grid".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --spot-size 280 --accent "rgba(212, 163, 89, 0.75)" --format css-js
node scripts/generate.mjs --spot-size 320 --radius 14 --format react
node scripts/generate.mjs --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Track pointer coordinates on the parent grid container (not individual cards) so neighboring card borders illuminate BEFORE the cursor enters them.
2. Update `--spot-x` and `--spot-y` via `requestAnimationFrame` with relative `card.getBoundingClientRect()` offsets; never trigger layout thrashing inside `pointermove`.
3. Mask the spotlight strictly to the 1px border (`mask-composite: exclude`) and gate behind `@media (hover: hover) and (pointer: fine)` and `prefers-reduced-motion: no-preference`.

## Common Pitfalls to Avoid

- Attaching `pointermove` per card instead of the group container loses the signature proximity bleed onto adjacent cards.
- Calling `getBoundingClientRect()` on dozens of cards synchronously without rAF throttling causes dropped frames on 120Hz displays.

## Verification Checklist

- [ ] Move cursor across the gutter between two cards: both adjacent borders light up smoothly before hovering either card.
- [ ] Confirm zero effect / zero stuck glow on touch devices (`pointer: coarse`) and reduced-motion mode.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/spotlight-border
