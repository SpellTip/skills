---
name: corner-correction
description: "Prevent frustrating head-bonk stops when a jumping player clips the outer few pixels of an overhead platform corner by nudging them smoothly around the ledge while preserving upward velocity. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: corner correction, head bonk on brick corner, clipping ceiling edge ruins jump, corner nudging celeste, 边角修正, 撞角修正, 起跳总磕砖角."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "103"
  chapter: "game-feel"
  capability: "collision-nudge-solver"
  demo: "https://spelltip.com/en/spell/corner-correction"
  repository: "https://github.com/SpellTip/skills"
---

# Corner Correction (边角修正 / コーナー補正)

Why Celeste never bonks your head when your helmet grazes a brick corner—that 6px slip is Corner Correction.

> **Capability**: Computes outer/inner ceiling probe ray offsets and generates pixel-stepped lateral Corner Correction nudge solvers that preserve upward jump momentum.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/corner-correction](https://spelltip.com/en/spell/corner-correction)

## When to Use This Skill

- Players jumping near overhead ceilings snag by 2–5 pixels and drop straight down instead of sliding gracefully past the corner.
- User asks for "Celeste ceiling corner correction", "head-bonk forgiveness", or "ledge corner nudge".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --max-nudge-px 6 --width 16 --height 24 --engine ts
node scripts/generate.mjs --max-nudge-px 8 --engine godot --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Only trigger corner correction when ascending (`vy < 0` in Y-down) and ONLY ONE outer corner overlaps while the opposite side + inner clearance probe is completely free.
2. Search incrementally from `1px` to `maxNudgePx` (`4–8px`, <= 35% of collider width) and move the player to the minimum valid clear offset without zeroing `vy`.
3. Abort cleanly if both corners hit (solid flat ceiling) or if nudging would push the player into a side wall.

## Common Pitfalls to Avoid

- Setting `maxNudgePx >= colliderWidth / 2` teleports the player noticeably sideways through tight gaps.
- Applying corner correction AFTER zeroing `vy` on ceiling collision defeats its purpose — run corner correction BEFORE cancelling upward velocity.

## Verification Checklist

- [ ] Jump clipping the rightmost 4px of an overhead tile: character nudges smoothly right and continues rising at full `vy`.
- [ ] Jump directly under the middle of a ceiling: normal head-bonk stops upward motion immediately.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/corner-correction
