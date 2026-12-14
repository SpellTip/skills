---
name: spring-overshoot
description: "Replace robotic cubic-bezier easing with physically integrated spring physics — generating exact damping ratios (ζ), Framer Motion configs, and pure CSS linear() timing functions. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: spring physics, spring overshoot, interruptible animation, ease-in-out feels stiff, 弹簧物理, 弹簧过冲, 打断动画卡顿."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "340"
  chapter: "interaction"
  capability: "physics-solver-and-css-generator"
  demo: "https://spelltip.com/en/spell/spring-overshoot"
  repository: "https://github.com/SpellTip/skills"
---

# Spring Physics (弹簧物理 / スプリング物理)

AI’s ease-in-out modals feel like stiff slides? Real Spring Physics gives them living momentum.

> **Capability**: Simulates a real damped harmonic oscillator (stiffness/damping/mass) to compute ζ, overshoot %, settle time, Motion config, pure CSS linear() curves, and an ASCII curve plot.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/spring-overshoot](https://spelltip.com/en/spell/spring-overshoot)

## When to Use This Skill

- UI toggles, drawers, popovers, or pills feel sterile with `ease-in-out` or snap abruptly when interrupted mid-flight.
- User asks for "spring animation", "bouncy feel", "CSS linear() spring", or "Framer Motion spring tuning".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --stiffness 260 --damping 16 --mass 1.0 --format css
node scripts/generate.mjs --preset snappy --format ascii
node scripts/generate.mjs --stiffness 340 --damping 22 --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Integrate the damped harmonic oscillator $F = -k(x - x_{target}) - c \cdot v$ instead of faking springs with fixed-duration `cubic-bezier` curves.
2. Check damping ratio $\zeta = \frac{c}{2\sqrt{km}}$: `0.55–0.85` for lively tactile UI overshoot, `0.95–1.0` (critically damped) for large sheets/modals with zero wobble.
3. Always respect `prefers-reduced-motion: reduce` by collapsing overshoot to an instant opacity fade or critically damped transition.

## Common Pitfalls to Avoid

- Using underdamped springs (`ζ < 0.45`) on full-screen modals or dense dashboards causes nauseating jello wobble.
- Truncating CSS `linear()` duration too early causes a visible snap at the final frame — always solve until `|1 - x| < 0.002` and `|v| < 0.01`.

## Verification Checklist

- [ ] Inspect computed `ζ`, overshoot %, and settle duration before shipping.
- [ ] Interrupt an interactive spring mid-motion (JS physics): velocity carries over smoothly with zero position jump.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/spring-overshoot
