---
name: toast-stacking
description: "Replace screen-blocking vertical toast towers with Sonner-style depth-scaled 3D stacked notifications that collapse cleanly at rest and fan out smoothly on hover. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: toast stacking, sonner toast stack, collapsed notification deck, hover expand toasts, 深度堆叠通知, Toast 堆叠, 通知折叠展开."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "342"
  chapter: "interaction"
  capability: "geometry-css-component-generator"
  demo: "https://spelltip.com/en/spell/toast-stacking"
  repository: "https://github.com/SpellTip/skills"
---

# Toast Stacking (深度堆叠通知 / トーストスタッキング)

Collapse burst notifications into a depth-scaled 3D deck that fans out cleanly on hover instead of building a screen-blocking wall.

> **Capability**: Computes exact 3D depth-scaled toast stack transforms (translateY, scale, opacity, z-index) and hover-expansion CSS + aria-live markup.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/toast-stacking](https://spelltip.com/en/spell/toast-stacking)

## When to Use This Skill

- Multiple rapid notifications pile vertically across the screen and cover navigation or main content.
- User asks for "Sonner toast stack", "depth-scaled notifications", or "collapsible toast deck".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --max-visible 3 --scale-step 0.05 --offset-y 14 --format css
node scripts/generate.mjs --position top-right --max-visible 4 --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Keep only the newest `maxVisible` (`3`) toasts visible in a compact deck: each deeper toast steps back by `scale = 1 - idx * scaleStep` (`0.05`) and peeks out by `offsetY` (`12–16px`).
2. Expand the full stack seamlessly on hover or keyboard focus-within, pausing auto-dismiss timers while the user inspects the deck.
3. Mark status notifications `role="status" aria-live="polite"` (and urgent errors `role="alert"`) so screen readers announce updates without stealing focus.

## Common Pitfalls to Avoid

- Forgetting an invisible hover bridge between expanded toasts causes the stack to snap shut when the cursor crosses the gap.
- Animating `bottom`/`top` layout offsets instead of `transform: translate3d(...) scale(...)` causes janky repaints.

## Verification Checklist

- [ ] Fire 5 toasts rapidly: newest sits crisp on top while older toasts tuck cleanly behind with subtle depth scaling.
- [ ] Hover over the stack: cards fan out smoothly with no flicker across gaps and auto-dismiss pauses.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/toast-stacking
