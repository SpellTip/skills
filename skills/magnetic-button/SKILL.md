---
name: magnetic-button
description: "Create tactile magnetic buttons that subtly pull toward nearby cursors with differential inner-label parallax and damped spring snap-back. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: magnetic cursor, magnetic button, button pulls toward mouse, dual layer parallax hover, 磁吸按钮, 引力光标, 按钮跟着鼠标动."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "339"
  chapter: "interaction"
  capability: "physics-interaction-generator"
  demo: "https://spelltip.com/en/spell/magnetic-button"
  repository: "https://github.com/SpellTip/skills"
---

# Magnetic Cursor (磁吸按钮 / マグネットボタン)

Why boutique site buttons subtly pull toward your pointer before you click: Magnetic Cursor.

> **Capability**: Generates dual-layer magnetic pull + damped spring return controllers (outer container + inner label parallax) gated cleanly for fine pointers and reduced motion.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/magnetic-button](https://spelltip.com/en/spell/magnetic-button)

## When to Use This Skill

- Hero CTAs, floating action buttons, or icon docks feel stiff on desktop hover and need subtle tactile physical pull.
- User asks for "magnetic button", "cursor pull button", or "Apple/awwwards magnetic hover".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --strength 0.32 --max-offset 12 --inner-parallax 0.5
node scripts/generate.mjs --format react --max-offset 14
node scripts/generate.mjs --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Cap maximum translation to a tight tactile leash (`8–16px`) and animate strictly via `transform: translate3d(...)` so layout hit-testing stability is preserved.
2. Apply secondary inner parallax (`0.35–0.55x` of outer shift) to the button label/icon for unmistakable depth.
3. Gate exclusively behind `(hover: hover) and (pointer: fine)` and `prefers-reduced-motion: no-preference`, and snap back with a smooth spring on `pointerleave`.

## Common Pitfalls to Avoid

- Measuring `getBoundingClientRect()` on the moving child instead of a stationary outer wrapper causes feedback oscillation as the button chases itself.
- Leaving magnetic drift enabled on touch devices creates stuck off-center buttons after tap.

## Verification Checklist

- [ ] Approach button edges slowly: outer pill and inner label glide smoothly without jittering at the boundary.
- [ ] Leave button rapidly: returns cleanly to `(0, 0)` with zero residual offset.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/magnetic-button
