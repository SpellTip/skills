# Variable Jump Height (可变跳高) — Reference Specification

- **Canonical Slug**: `variable-jump-height`
- **Spell No.**: `#102`
- **Chapter**: CH. III · Game Feel (游戏手感)
- **Aliases**: 可变跳高 · 可変ジャンプ
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/variable-jump-height
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/variable-jump-height
- **Live Markdown API**: https://spelltip.com/api/spells/variable-jump-height.md

## Core Insight

Why Mario hops lightly on a tap and soars on a hold—cutting upward speed on release is Variable Jump Height.

> 中文要点：为什么马里奥轻点小跳、长按高跳，从不撞低天花板？松键瞬间截断上升速度，叫 Variable Jump Height。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Let players do a short hop when tapping jump quickly and a full high jump when holding it.
> 让玩家轻点跳键时跳矮一点，长按时才跳到最高，不然过低天花板老撞头。

### Canonical Prompt Spec (After)

```text
Implement Variable Jump Height in the character controller: apply full jumpVelocity on the press-down edge for zero takeoff latency, and while ascending (vy < 0) apply either an instant release cut (vy *= 0.5 on jump-up after minJumpTimeMs = 40) or a lowJumpGravityMultiplier = 2.4 whenever !isJumpHeld, ensuring release checks never modify downward velocity (vy >= 0).
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Replay a 50ms quick tap and a 250ms hold side-by-side under a low beam.
- **CAST: OFF (Default Failure)**: Both trajectories trace identical full-height arcs, slamming both characters straight into the low beam.
- **CAST: ON (With Variable Jump Height)**: Releasing early cuts upward velocity so the 50ms tap clears cleanly beneath the beam while the 250ms hold still reaches it.

## Engineering Notes

Fixed-impulse jumps lock the player into a single towering parabola regardless of how briefly they tapped the button, turning low ceilings and tight spike corridors into constant head-bonks. **Variable Jump Height** launches with full upward velocity on press — keeping takeoff instantaneous with zero charge delay — then trims the apex the instant the player releases early.

### Engineering Mechanics

1. Launch immediately on press with full `jumpVelocity` so takeoff latency stays `0ms` (never wait to measure hold duration before leaving the ground).
2. On the jump-release edge while ascending (`vy < 0`), multiply upward speed by a cut factor (`vy *= jumpCutMultiplier`, typically `0.45–0.55`) or clamp `vy = Math.max(vy, minReleaseVy)`.
3. Alternatively, apply a higher `lowJumpGravityMultiplier` (`2.2×–2.8×`) whenever `vy < 0 && !isJumpHeld` for a smoother curved chop rather than a sharp velocity kink.
4. Guard with a brief `minJumpTimeMs` (~40ms) and ignore release checks once `vy >= 0` so letting go mid-fall never alters descent speed.

## Symptom Triggers & Multilingual Aliases

- **EN**: short hop vs full jump, tap jump still hits ceiling, jump cut multiplier, hold duration jump height, jump too high on quick tap, platformer jump control
- **ZH**: 可变跳高、轻点也跳满高度、小跳总会撞头、大小跳控制、松键截断跳跃、按住时长控高度
