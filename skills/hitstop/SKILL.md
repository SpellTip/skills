---
name: hitstop
description: "Add visceral weight to melee strikes, parries, and collisions with calibrated Hitstop freeze-frames that halt actor simulation while keeping micro-shake and VFX alive. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: impact freeze, hitlag, melee combat feels floaty, heavy sword weight, 顿帧, 打击感, 命中停顿."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "015"
  chapter: "game-feel"
  capability: "game-feel-freeze-controller"
  demo: "https://spelltip.com/en/spell/hitstop"
  repository: "https://github.com/SpellTip/skills"
---

# Hitstop (顿帧 / ヒットストップ)

Why Street Fighter and Hollow Knight punches feel impossibly heavy: freezing both fighters for 65ms—Hitstop.

> **Capability**: Calibrates combat impact hitstop freeze budgets (light/medium/heavy/parry) and generates unscaled-time micro-shake freeze controllers for TS, Unity, and Godot.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/hitstop](https://spelltip.com/en/spell/hitstop)

## When to Use This Skill

- Sword swings, punches, or collisions pass through enemies feeling weightless like cutting through air.
- User asks for "combat impact feel", "freeze frames on hit", or "Street Fighter / Hollow Knight hitstop".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --tier heavy --fps 60 --engine ts
node scripts/generate.mjs --tier parry --engine unity
node scripts/generate.mjs --format table
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Freeze only combat actors/physics (`simDt = 0` or local actor pause) while continuing to update unscaled real-time micro-shake, hit-sparks, and audio.
2. Scale duration strictly by impact tier (`light: 35–50ms / 2–3f`, `medium: 65–85ms / 4–5f`, `heavy: 100–135ms / 6–8f`, `parry/KO: 150–200ms / 9–12f`).
3. Buffer player inputs during the hitstop window so directional/combo inputs queued during freeze execute immediately when time resumes.

## Common Pitfalls to Avoid

- Freezing global `Time.timeScale = 0` without unscaled input buffering makes controls feel dropped and unresponsive.
- Using heavy 150ms hitstop on rapid multi-hit attacks turns combat into a slideshow.

## Verification Checklist

- [ ] Land light vs. heavy blows: heavy hits pause perceptibly longer with crisp micro-shake and zero dropped follow-up inputs.
- [ ] Hit sparks and audio continue smoothly while attacker/target freeze at contact pose.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/hitstop
