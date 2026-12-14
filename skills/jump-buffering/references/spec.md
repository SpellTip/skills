# Jump Buffering (跳跃预输入) — Reference Specification

- **Canonical Slug**: `jump-buffering`
- **Spell No.**: `#101`
- **Chapter**: CH. III · Game Feel (游戏手感)
- **Aliases**: 跳跃预输入 · ジャンプ先行入力
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/jump-buffering
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/jump-buffering
- **Live Markdown API**: https://spelltip.com/api/spells/jump-buffering.md

## Core Insight

Tapped Jump 80ms before landing and got ignored? Remembering early presses for 120ms is called Jump Buffering.

> 中文要点：落地前 0.08 秒按跳被直接吞键？把提前按下的指令缓存 120ms，这叫 Jump Buffering。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Fix jumping so pressing the jump button right before landing still makes the character jump.
> 修一下跳跃手感，落地前刚按了跳键却没反应，还得落地后再按一次。

### Canonical Prompt Spec (After)

```text
Implement Jump Buffering in the platformer controller: on the discrete jump-down edge set jumpBufferRemainingMs = 120, decrement by dtMs each fixed tick, trigger a jump on the first tick where isGrounded && jumpBufferRemainingMs > 0, immediately reset jumpBufferRemainingMs = 0 on consumption, and apply short-hop impulse if the jump key was already released before touchdown.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Tap and release Jump 80ms before the ball touches down.
- **CAST: OFF (Default Failure)**: The input indicator flashes and extinguishes mid-air; on landing, the ball simply stops dead on the floor.
- **CAST: ON (With Jump Buffering)**: Touchdown arrives within the 120ms buffer, consuming the cached press on the landing frame to launch immediately from a single tap.

## Engineering Notes

Players instinctively press **Jump** a few frames *before* their feet touch the ground during rapid hops. Without a buffer, that edge-triggered press fires while `isGrounded` is still `false` and is silently discarded, leaving the character glued to the floor until the player taps a second time. **Jump Buffering** stores the intent in a short countdown timer and consumes it on the very first grounded physics tick.

### Engineering Mechanics

1. On the discrete `jumpPressed` edge (never continuous hold), set `jumpBufferRemainingMs = 120` (typically **100ms–130ms**).
2. Decrement `jumpBufferRemainingMs = Math.max(0, jumpBufferRemainingMs - dtMs)` every fixed simulation step while airborne.
3. Whenever `isGrounded && jumpBufferRemainingMs > 0`, execute the jump immediately and zero `jumpBufferRemainingMs = 0` so a single tap cannot double-trigger.
4. Combine with **Coyote Time** (post-ledge grace) and **Variable Jump Height** (checking if the button was already released to apply short-hop velocity).

## Symptom Triggers & Multilingual Aliases

- **EN**: jump input eaten before landing, early jump press ignored, consecutive jumps feel unresponsive, pre-landing jump queue, input buffering, platformer game feel
- **ZH**: 跳跃预输入、落地前按跳没反应、连跳总要再按一次、跳跃吞键、提前按跳无效、落地缓冲
