---
name: dither-dissolve
description: "Generate phase-locked 4×4 Bayer ordered-dither curtain transitions with exact tile-period stepping (steps(N, end)), vertical row stagger, frontier pixel sparks, and prefers-reduced-motion bypass. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: dither dissolve, bayer dither transition, phase locked mask transition, ordered dither curtain wipe, 拜耳抖动转场, 像素溶解转场, 相位锁定抖动遮罩."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "345"
  chapter: "interaction"
  capability: "bayer-mask-and-transition-generator"
  demo: "https://spelltip.com/en/spell/dither-dissolve"
  repository: "https://github.com/SpellTip/skills"
---

# Dither Dissolve (拜耳抖动转场 / ベイヤーディザー転換)

Swap entire UI worlds through a phase-locked 4×4 Bayer dither curtain so every 4px cell snaps binary in place with amber sparks.

> **Capability**: Generates phase-locked 4×4 Bayer ordered-dither SVG data-URI masks, synchronized frontier pixel spark overlays, CSS steps(N, end) keyframes, and zero-JS React transition wrappers.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/dither-dissolve](https://spelltip.com/en/spell/dither-dissolve)

## When to Use This Skill

- Swapping two high-contrast UI states with a linear-gradient wipe or opacity fade produces muddy grey blur or a sliding "screen-door" dot artifact.
- User asks for "dither dissolve", "Bayer pixel curtain transition", "1-bit ordered dither wipe", or "phase-locked SVG mask steps".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --cell-px 4 --steps 34 --duration-ms 540 --spark-color "#F5A623" --format css
node scripts/generate.mjs --cell-px 4 --steps 34 --format react
node scripts/generate.mjs --cell-px 4 --steps 34 --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Lock every animation step to an integer multiple of the `4 × cellPx` tile period (`travelPx / steps = k × tilePx`) using `animation-timing-function: steps(N, end)` so individual pixel cells flip binary ON/OFF in place with zero horizontal sliding.
2. Apply a subtle vertical row stagger (`[0, -1, 1, 0]`) across 4 stacked Bayer tile rows (`height = 4 × tilePx`) to eliminate stiff vertical banding while keeping exact horizontal phase lock.
3. Render crisp frontier sparks strictly on cells where `bayer[by][bx] === threshold` in a synchronized SVG overlay using `shape-rendering="crispEdges"` and `image-rendering: pixelated`.
4. Honor `@media (prefers-reduced-motion: reduce)` by disabling mask animations and snapping cleanly to the destination view with zero flicker.

## Common Pitfalls to Avoid

- Animating `mask-position` with `linear` or `ease-in-out` instead of `steps(N, end)` drags the Bayer matrix continuously across sub-pixels, destroying the stationary pixel-flip illusion.
- Choosing a travel distance that is not divisible by `steps × (4 × cellPx)` breaks phase lock on every single frame.

## Verification Checklist

- [ ] Run `--cell-px 4 --steps 34 --json` and verify `tilePx === 16`, `stepPx % tilePx === 0`, `travelPx === steps * stepPx`, and `phaseLocked === true`.
- [ ] Confirm emitted CSS includes `@media (prefers-reduced-motion: reduce)` and `steps(34, end)`.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/dither-dissolve
