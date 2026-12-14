---
name: variable-jump-height
description: "Derive exact non-floaty platformer jump physics (initial velocity, gravity, early-release cut, and heavier fall multiplier) analytically from desired jump height and time-to-apex. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: short hop vs full jump, tap jump still hits ceiling, jump cut multiplier, hold duration jump height, 可变跳高, 轻点也跳满高度, 小跳总会撞头."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "102"
  chapter: "game-feel"
  capability: "kinematics-physics-solver"
  demo: "https://spelltip.com/en/spell/variable-jump-height"
  repository: "https://github.com/SpellTip/skills"
---

# Variable Jump Height (可变跳高 / 可変ジャンプ)

Why Mario hops lightly on a tap and soars on a hold—cutting upward speed on release is Variable Jump Height.

> **Capability**: Analytically solves exact jump launch velocity (v0), base gravity (g), low-jump cut gravity, and crisp fall gravity from designer-friendly maxHeight / minHeight / timeToApex.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/variable-jump-height](https://spelltip.com/en/spell/variable-jump-height)

## When to Use This Skill

- Platformer jumps feel floaty like moon gravity or always rise to a single fixed height regardless of tap vs. hold duration.
- User wants exact `v0` and `gravity` constants for a target tile/pixel jump height.

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --max-height 128 --min-height 48 --time-to-apex 0.36 --fall-multiplier 1.65
node scripts/generate.mjs --max-height 4.0 --min-height 1.5 --time-to-apex 0.38 --engine unity
node scripts/generate.mjs --max-height 128 --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Solve analytically from designer metrics rather than hand-guessing constants: $g = \frac{2 H_{max}}{t_{apex}^2}$ and $v_0 = \frac{2 H_{max}}{t_{apex}}$.
2. Apply early-release cut (`lowJumpMultiplier = H_max / H_min` or `vy *= 0.45–0.55` when ascending and button released) so short taps yield crisp low hops.
3. Apply asymmetric heavier falling gravity (`fallMultiplier ≈ 1.4–2.0`, plus optional brief apex hang-time `|vy| < threshold` with `0.6x` gravity) to eliminate floaty descents.

## Common Pitfalls to Avoid

- Hardcoding `vy = 0` on button release causes an unnatural sharp midair stop — prefer velocity damping (`vy *= 0.5`) or increased release gravity.
- Using un-clamped terminal velocity lets players tunnel through thin platforms on long falls.

## Verification Checklist

- [ ] Hold Jump fully: peak altitude matches `--max-height` within 2% and reaches apex at `--time-to-apex`.
- [ ] Tap Jump briefly: peak altitude settles near `--min-height` with zero harsh freeze.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/variable-jump-height
