---
name: frame-rate-independent-damping
description: "Replace frame-rate-dependent lerp(a, b, alpha) with exact exponential damping 1 - exp(-λ · dt) so 30, 60, 120, and 144 FPS trajectories converge identically. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: frame rate independent lerp, lerp smoothing delta time, 1 - exp(-lambda * dt), freya holmer lerp smoothing, 帧率无关阻尼, 帧率无关 lerp, 144Hz 物理变快."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "137"
  chapter: "game-feel"
  capability: "physics-math-solver"
  demo: "https://spelltip.com/en/spell/frame-rate-independent-damping"
  repository: "https://github.com/SpellTip/skills"
---

# Frame-Rate-Independent Damping (帧率无关指数阻尼 / フレームレート独立指数減衰)

Camera smoothing feeling 2.4× faster on 144Hz monitors than 60Hz? Replace lerp(a, b, 0.1) with 1 - exp(-λ · dt).

> **Capability**: Solves exact frame-rate-independent exponential decay constants (λ = ln(2) / halfLife), compares 30/60/120/144 FPS step factors, and exports TS / Unity C# / Godot.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/frame-rate-independent-damping](https://spelltip.com/en/spell/frame-rate-independent-damping)

## When to Use This Skill

- Camera smoothing, cursor follow, or animation damping feels faster on 144Hz monitors than on 60Hz.
- User asks for "frame-rate independent lerp", "1 - exp(-lambda * dt)", or "deltaTime smoothing formula".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --half-life-ms 80 --engine ts
node scripts/generate.mjs --half-life-ms 120 --engine unity
node scripts/generate.mjs --half-life-ms 80 --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Use `t = 1 - Math.exp(-lambda * dt)` where `lambda = Math.LN2 / halfLifeSec` instead of fixed-alpha `lerp(a, b, 0.1)` or `speed * dt`.
2. Clamp `dt = Math.min(dt, 0.1)` to guard tab-resume spikes; `1 - exp(-λ·dt)` stays strictly in `[0, 1)` for every positive `dt`.

## Common Pitfalls to Avoid

- Writing `lerp(a, b, speed * dt)` still drifts across frame rates and overshoots/explodes whenever `speed * dt > 1`.

## Verification Checklist

- [ ] Simulate 30 FPS and 144 FPS side-by-side: confirm identical elapsed time to reach 50% and 99% of target.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/frame-rate-independent-damping
