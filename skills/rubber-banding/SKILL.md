---
name: rubber-banding
description: "Implement tactile iOS-grade asymptotic rubber-banding resistance at drag/scroll boundaries using Apple’s hyperbolic formula with spring release. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: overscroll bounce, elastic scroll, ios pull resistance, hard scroll wall, 阻尼回弹, 下拉回弹, 越界弹性."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "041"
  chapter: "interaction"
  capability: "physics-curve-solver"
  demo: "https://spelltip.com/en/spell/rubber-banding"
  repository: "https://github.com/SpellTip/skills"
---

# Rubber-Banding (阻尼回弹 / ラバーバンド)

Why iOS lists stretch softly at the end instead of slamming into a brick wall: Rubber-Banding.

> **Capability**: Implements Apple iOS asymptotic overscroll resistance f(x, d, c) = (x·d·c)/(d + c·x) + inverse solver, displacement table, and TS/React helper.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/rubber-banding](https://spelltip.com/en/spell/rubber-banding)

## When to Use This Skill

- A custom carousel, bottom sheet, pull-to-refresh control, or swipeable drawer slams harshly into a hard `clamp(min, max)` wall.
- User asks for "iOS bounce resistance", "elastic overscroll", or "rubber banding".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --dimension 400 --coefficient 0.55 --format table
node scripts/generate.mjs --dimension 320 --coefficient 0.55 --format ts
node scripts/generate.mjs --dimension 400 --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Use an asymptotic diminishing-returns curve $f(x, d, c) = \frac{x \cdot d \cdot c}{d + c \cdot x}$ (default `c = 0.55`, matching UIScrollView) so displacement never crosses the asymptote `d` while staying C∞ smooth at `x = 0`.
2. Preserve sign symmetry for both negative and positive overscroll (`sign(delta) * rubberBand(|delta|, d, c)`).
3. Snap back on pointer release with a velocity-preserving critically-damped spring (not a linear ease).

## Common Pitfalls to Avoid

- Multiplying overscroll by a flat linear factor (`delta * 0.3`) lets users drag elements completely off-screen on long pulls.
- Applying `Math.sqrt(x)` creates an infinite slope discontinuity right at the boundary `x = 0` — the hyperbolic formula starts with clean initial slope `c`.

## Verification Checklist

- [ ] Pull gently past the boundary: resistance starts smoothly at `0.55x` without a jump.
- [ ] Pull aggressively across the full viewport: displacement smoothly approaches the asymptote without exposing empty void.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/rubber-banding
