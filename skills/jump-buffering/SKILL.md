---
name: jump-buffering
description: "Stop dropping early pre-landing jump presses by buffering Jump inputs for 100–150ms and firing on exact frame 0 of touchdown, unified cleanly with Coyote Time. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: jump input eaten before landing, early jump press ignored, consecutive jumps feel unresponsive, pre-landing jump queue, 跳跃预输入, 落地前按跳没反应, 连跳总要再按一次."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "101"
  chapter: "game-feel"
  capability: "game-feel-input-resolver"
  demo: "https://spelltip.com/en/spell/jump-buffering"
  repository: "https://github.com/SpellTip/skills"
---

# Jump Buffering (跳跃预输入 / ジャンプ先行入力)

Tapped Jump 80ms before landing and got ignored? Remembering early presses for 120ms is called Jump Buffering.

> **Capability**: Generates a unified Jump Buffer + Coyote Time dual-timer platformer jump resolver for TypeScript, Unity C#, and Godot GDScript.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/jump-buffering](https://spelltip.com/en/spell/jump-buffering)

## When to Use This Skill

- Pressing Jump a fraction of a second before touching the ground gets ignored, forcing players to mash Jump repeatedly.
- User asks for "input buffering", "responsive bunny-hop jump", or "Celeste jump buffer + coyote time".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --buffer-ms 120 --coyote-ms 100 --engine ts
node scripts/generate.mjs --buffer-ms 130 --coyote-ms 100 --engine godot
node scripts/generate.mjs --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Record `bufferTimer = bufferDuration` (`100–150ms`) on every jump button-down edge, and decrement by `dt` each step.
2. Fire the jump whenever `bufferTimer > 0 && coyoteTimer > 0`, and immediately clear BOTH timers (`bufferTimer = 0; coyoteTimer = 0`) atomically.
3. Never trigger on button-held (`isDown`) — only on fresh press edge (`justPressed`) so holding Jump does not pogo-stick uncontrollably.

## Common Pitfalls to Avoid

- Setting buffer > 200ms causes accidental unwanted jumps long after the player changed their mind.
- Clearing only `coyoteTimer` while leaving `bufferTimer > 0` can fire a ghost jump on the next frame.

## Verification Checklist

- [ ] Press Jump 5 frames before landing: character rebounds instantaneously on the exact touchdown frame.
- [ ] Hold Jump continuously while landing: does NOT trigger repeated pogo bounces.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/jump-buffering
