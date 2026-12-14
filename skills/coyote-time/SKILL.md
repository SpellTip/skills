---
name: coyote-time
description: "Make platformer ledge jumps feel fair and responsive by granting a 80–120ms grounded grace window after stepping off a ledge, with strict single-jump lockouts. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: make jumps feel responsive, platformer controls feel sticky, unfair cliff edges, game feel, 跳跃宽限, 土狼时间, 走下悬崖跳不起来."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "014"
  chapter: "game-feel"
  capability: "game-feel-timing-generator"
  demo: "https://spelltip.com/en/spell/coyote-time"
  repository: "https://github.com/SpellTip/skills"
---

# Coyote Time (土狼时间 / コヨーテタイム)

Why Celeste lets you jump a split second after stepping off a cliff—the classic secret called Coyote Time.

> **Capability**: Converts coyote-time grace windows between ms and frames and generates double-jump-safe Coyote Time controllers for TypeScript, Unity C#, and Godot GDScript.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/coyote-time](https://spelltip.com/en/spell/coyote-time)

## When to Use This Skill

- Players feel robbed when pressing Jump a frame or two after walking off a platform edge.
- User asks for "forgiving platformer jump", "ledge grace period", or "Celeste coyote time".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --ms 100 --fps 60 --engine ts
node scripts/generate.mjs --ms 110 --fps 60 --engine unity
node scripts/generate.mjs --ms 100 --engine godot --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Reset `coyoteTimer = coyoteDuration` while genuinely grounded, and decrement by `dt` once airborne (`Math.max(0, coyoteTimer - dt)`).
2. Immediately zero `coyoteTimer = 0` on jump execution so players can NEVER trigger a mid-air double jump inside the grace window.
3. Keep the window crisp (`80–120ms`, `5–7` frames at 60fps); above `150ms` players visibly float in midair before launching.

## Common Pitfalls to Avoid

- Forgetting to clear `coyoteTimer` after jumping lets rapid taps double-jump off ledges.
- Granting coyote time after launching upward from a jump pad or wall jump instead of only when walking off a floor.

## Verification Checklist

- [ ] Walk off a ledge and press Jump 4 frames later: jump executes cleanly.
- [ ] Tap Jump twice rapidly on a ledge: second tap never fires a second jump.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/coyote-time
