---
name: anticipation
description: "Give attacks, dashes, leaps, and UI launches unmistakable kinetic weight and readable combat telegraphs using calibrated 3-phase Anticipation -> Action -> Follow-Through timing. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: anticipation, dash punch feels weightless, windup before attack, character suddenly snaps forward, 蓄力预备, 预备动作, 冲刺出拳太轻飘."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "109"
  chapter: "game-feel"
  capability: "action-timing-state-machine"
  demo: "https://spelltip.com/en/spell/anticipation"
  repository: "https://github.com/SpellTip/skills"
---

# Anticipation (蓄力预备 / 予備動作)

Want a dash or punch to actually feel heavy? Pull backward for 140ms first—Anticipation.

> **Capability**: Computes exact 3-phase action frame budgets (Anticipation -> Action -> Follow-Through) with telegraph displacement and cancel-window state machines.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/anticipation](https://spelltip.com/en/spell/anticipation)

## When to Use This Skill

- Player dashes, heavy swings, enemy attacks, or UI pop-outs launch instantaneously from rest with zero windup or readability.
- User asks for "attack telegraph windup", "Disney anticipation phase", or "3-phase action timing".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --total-ms 420 --ratio 0.25,0.20,0.55 --fps 60
node scripts/generate.mjs --total-ms 300 --cancel-window-ms 80 --engine ts --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Pull visual posture opposite to the primary motion vector during Anticipation (typically `20–30%` of total action budget, or `3–6` fast frames for responsive player moves and `12–24` frames for readable enemy telegraphs).
2. Support input cancel / dodge-cancel during the windup window on player moves so anticipation adds feel without locking the player into unfair sluggishness.
3. Trigger the active hitbox or burst cleanly on exact frame 0 of the Action phase.

## Common Pitfalls to Avoid

- Adding 300ms anticipation to a basic player jump or light attack makes controls feel muddy — keep player-initiated anticipation subtle (`30–70ms`) and reserve long telegraphs for heavy/enemy moves.

## Verification Checklist

- [ ] Inspect frame breakdown: Windup -> Active -> Recovery sum cleanly to total budget.
- [ ] Cancel player windup with Dodge before Active frame 0: cancels cleanly without triggering the attack hitbox.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/anticipation
