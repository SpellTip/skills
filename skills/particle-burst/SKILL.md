---
name: particle-burst
description: "Anchor melee and collision hits in world space by spawning a directional cone of pooled sparks along surfaceNormal ± 35° at the exact contact coordinate with zero per-burst GC allocations. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: particle burst, directional hit sparks, object pool particles zero gc, debris burst emitter, 粒子迸发, 震屏碎屑, 受击火花."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "116"
  chapter: "game-feel"
  capability: "game-feel-vfx-emitter-generator"
  demo: "https://spelltip.com/en/spell/particle-burst"
  repository: "https://github.com/SpellTip/skills"
---

# Particle Burst (粒子迸发 / パーティクルバースト)

Swapping a cracked sprite hides where the blow landed—fire pooled sparks along the surface normal ±35° at the exact contact point.

> **Capability**: Calibrates zero-GC fixed-capacity ring-buffer particle pools and generates surface-normal directional burst emitters with exponential drag and gravity for TS, Unity C#, and Godot.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/particle-burst](https://spelltip.com/en/spell/particle-burst)

## When to Use This Skill

- Swapping a cracked sprite or deleting an enemy in one frame fails to communicate exact impact location and force.
- User asks for "hit sparks", "directional debris burst", "zero-GC particle pool", or "impact particles".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --pool 96 --count 18 --spread-deg 35 --drag 3.4 --engine ts
node scripts/generate.mjs --pool 128 --count 20 --engine unity
node scripts/generate.mjs --engine godot --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Spawn debris strictly at the exact world contact point `(contactX, contactY)` rather than the target bounding-box center.
2. Orient velocities inside `surfaceNormal ± spreadDeg` (default `±35°`) with `0.5×–1.35×` speed jitter and staggered lifetimes (`200–440ms`).
3. Recycle slots from a preallocated fixed-capacity ring buffer (e.g. `96` slots) so rapid combo bursts produce zero heap allocations or GC pauses.

## Common Pitfalls to Avoid

- Allocating fresh particle objects with `particles.push({ ... })` and `filter()` every hit triggers GC spikes during multi-hit combos.
- Emitting uniformly across 360° from the object center hides which edge took the strike and the direction of impact energy.

## Verification Checklist

- [ ] Strike Left, Top, and Right faces rapidly: sparks fan outward along each face normal and active pool slots stay bounded at `<= poolSize` with `0` heap allocations per burst.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/particle-burst
