---
name: apex-hang
description: "Compute Apex Hang anti-gravity jump curves, hang-time windows, and extra horizontal reach across TypeScript, Unity C#, and Godot 4. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: apex hang, anti gravity apex jump, celeste jump physics, jump peak passes too fast, 顶点滞空, 顶点减重, 蔚蓝跳跃手感."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "104"
  chapter: "game-feel"
  capability: "apex-gravity-curve-solver"
  demo: "https://spelltip.com/en/spell/apex-hang"
  repository: "https://github.com/SpellTip/skills"
---

# Apex Hang (顶点滞空 / 頂点滞空（エイペックスハング）)

Cut gravity solely inside the near-zero vertical velocity band—extra airtime at the jump crest, followed by a crisp heavy fast-fall.

> **Capability**: Calibrates 3-phase jump gravity (1.0g rise, anti-gravity apex band, snappy fast-fall) and exports TS Canvas, Unity C# (Y-up), and Godot 4 GDScript code.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/apex-hang](https://spelltip.com/en/spell/apex-hang)

## When to Use This Skill

- Platformer jumps rush past the peak too quickly to steer mid-air, or reducing global gravity makes jumps feel moon-floaty.
- User asks for Celeste / Hollow Knight style apex hang time, anti-gravity jump crest, or asymmetric fall gravity.

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --gravity 1480 --jump-vy 475 --apex-threshold 82 --apex-scale 0.38 --fall-scale 1.48 --engine ts
node scripts/generate.mjs --gravity 28 --jump-vy 11 --apex-threshold 2.2 --engine unity
node scripts/generate.mjs --engine godot --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Apply reduced gravity (`apexScale`, e.g. `0.38–0.55`) strictly inside the narrow band `!grounded && Math.abs(vy) < apexThreshold`.
2. Pair apex gravity reduction with a heavier descent multiplier (`fallScale`, e.g. `1.35–1.55`) once falling past `apexThreshold` so landings stay crisp.
3. Respect coordinate-axis polarity: Y-down (`vy >= apexThreshold` falling) in Canvas/Godot 2D, and Y-up (`vy <= -apexThreshold` falling) in Unity.

## Common Pitfalls to Avoid

- Lowering base gravity globally instead of gating by `Math.abs(vy) < apexThreshold` turns every jump sluggish and floaty.
- Forgetting to gate `isAtApex` by `!grounded` slows down ground-level fall initiation or ledge step-off.

## Verification Checklist

- [ ] Compare equal-time breadcrumbs (`34ms` intervals) at `CAST OFF` vs `CAST ON`: apex dots cluster visibly across the crest (`~250–300ms` hang window) while descent steepens cleanly at `fallScale`.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/apex-hang
