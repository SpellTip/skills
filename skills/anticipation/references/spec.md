# Anticipation (蓄力预备) — Reference Specification

- **Canonical Slug**: `anticipation`
- **Spell No.**: `#109`
- **Chapter**: CH. III · Game Feel (游戏手感)
- **Aliases**: 蓄力预备 · 予備動作
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/anticipation
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/anticipation
- **Live Markdown API**: https://spelltip.com/api/spells/anticipation.md

## Core Insight

Want a dash or punch to actually feel heavy? Pull backward for 140ms first—Anticipation.

> 中文要点：为什么冲刺和挥拳看着特别有爆发力？秘诀是在向前冲之前，先反向蓄力退半步。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Make this dash punch feel explosive and heavy instead of abruptly snapping forward like a glitch.
> 让这个冲刺出拳更有力量和爆发感，现在一按就直接窜出去，看着很轻飘像卡顿。

### Canonical Prompt Spec (After)

```text
Add an Anticipation wind-up phase before the dash strike: pull the character and striking fist backward ~16px in a low coiled stance for 140ms (or 35–50ms for light player actions) before snapping into a 68ms high-velocity forward burst with brief contact impact and damped screen shake.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Trigger a dash punch at the stone pillar and compare 0ms snap against a 140ms reverse coil.
- **CAST: OFF (Default Failure)**: The striker teleports straight into a poke with 0ms buildup, feeling weightless and glitchy.
- **CAST: ON (With Anticipation)**: Coiling backward for 140ms loads visible tension before exploding forward into a heavy, screen-shaking strike.

## Engineering Notes

When a fighter snaps straight from idle into a forward dash in `0ms`, the eye misses where the force came from—the strike reads as weightless, like a dropped frame or glitch. **Anticipation** coils the body *backward* for a brief beat (**~140ms** for heavy punches/enemies, **30–50ms** for nimble player moves) before exploding forward, making the release feel ten times heavier.

### Engineering Mechanics

1. Author a brief **counter-motion coil** moving center-of-mass opposite the strike vector (pulling the fist and stance backward ~14–18px while crouching low) before the forward burst begins.
2. Tune wind-up duration by ownership: give heavy slams and enemy attacks a clear **120–250ms** coil for kinetic readability, while keeping light player moves snappy (**30–50ms** or cancellable) so input still feels crisp.
3. Contrast the still/coiled silhouette with a **1–2 frame explosive dash** (`60–80ms`), brief contact lock, and directional sparks + camera micro-shake on impact.
4. Keep the coil pose unmistakable in pure silhouette (rear weight shift + cocked arm) so players read incoming momentum even in peripheral vision.

## Symptom Triggers & Multilingual Aliases

- **EN**: anticipation, dash punch feels weightless, windup before attack, character suddenly snaps forward, animation anticipation principle, reverse coil before burst
- **ZH**: 蓄力预备、预备动作、冲刺出拳太轻飘、反向蓄力、蓄力前摇、动作僵硬没爆发力
