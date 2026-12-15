---
name: trauma-based-screen-shake
description: "Replace abrupt fixed-timer Math.random() camera jitter with stackable linear-decay trauma squared (T²) driving smooth 1D Perlin translation and micro-rotation. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: trauma based screen shake, camera shake trauma squared, perlin noise screen shake, juicy camera shake unity godot, 创伤值震屏, 震屏算法, 打击感震屏."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "115"
  chapter: "game-feel"
  capability: "physics-camera-generator"
  demo: "https://spelltip.com/en/spell/trauma-based-screen-shake"
  repository: "https://github.com/SpellTip/skills"
---

# Trauma-Based Screen Shake (创伤值震屏 / トラウマ値スクリーンシェイク)

Small hits and boss explosions shaking identically with Math.random()? Scale smooth Perlin camera rumble by trauma².

> **Capability**: Computes Trauma^2 / Trauma^3 camera shake decay curves and exports smooth 1D Perlin noise screen shake implementations for TS, Unity C#, and Godot.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/trauma-based-screen-shake](https://spelltip.com/en/spell/trauma-based-screen-shake)

## When to Use This Skill

- Light hits and heavy explosions shake identically or stop abruptly when a shake timer expires.
- User asks for "trauma based screen shake", "Perlin camera shake", or "Squirrel Eiserloh screen shake".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --decay 1.2 --power 2 --max-px 14 --max-deg 2.0 --engine ts
node scripts/generate.mjs --engine unity --max-px 18
node scripts/generate.mjs --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Store a single normalized `trauma ∈ [0, 1]` scalar, add weighted impulses per hit, and decay linearly (`trauma = max(0, trauma - decay * dt)`).
2. Scale amplitude non-linearly by `shake = trauma * trauma` (or `trauma³`) sampled through continuous 1D Perlin noise rather than `Math.random()`.
3. Apply shake strictly to the world camera while locking HUD layers stationary, multiplied by an accessibility scale (`0%–100%`).

## Common Pitfalls to Avoid

- Using `Math.random()` per frame creates harsh high-frequency static that worsens at 144Hz instead of smooth physical rumble.

## Verification Checklist

- [ ] Trigger a light hit (+0.28) vs. stacked heavy hits (+0.75 × 2) and confirm dramatic peak scaling, silky tail decay, and locked HUD.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/trauma-based-screen-shake
