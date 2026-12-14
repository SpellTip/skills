# Coyote Time (土狼时间) — Reference Specification

- **Canonical Slug**: `coyote-time`
- **Spell No.**: `#014`
- **Chapter**: CH. III · Game Feel (游戏手感)
- **Aliases**: 土狼时间 · コヨーテタイム
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/coyote-time
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/coyote-time
- **Live Markdown API**: https://spelltip.com/api/spells/coyote-time.md

## Core Insight

Why Celeste lets you jump a split second after stepping off a cliff—the classic secret called Coyote Time.

> 中文要点：为什么《蔚蓝》里走离悬崖半拍还能起跳，手感爽到停不下来？这个经典秘技叫 Coyote Time。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Make the platformer jumping feel better and less frustrating when running off edges.
> 让这个平台跳跃游戏在跑出边缘时更好跳、不那么容易失误。

### Canonical Prompt Spec (After)

```text
Implement Coyote Time (150ms post-ledge grace period) in the character controller: track timeSinceGroundedMs while airborne without having jumped, allow a grounded jump when timeSinceGroundedMs <= 150, consume the grace flag immediately on jump to prevent double jumps, and add jump buffering (120ms pre-landing).
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Run off a platform ledge and press Jump 80–120ms after your feet leave solid ground.
- **CAST: OFF (Default Failure)**: Frame-strict ground collision drops the jump input completely, sending the character straight into the pit.
- **CAST: ON (With Coyote Time)**: A 150ms post-ledge grace timer accepts the late input cleanly and consumes the flag immediately to prevent double jumps.

## Engineering Notes

In platformers, players almost always press **Jump** a fraction of a second *after* their feet visually leave a cliff edge. Strict grounded checks treat that input as invalid and drop the player straight into the abyss — even though the player swears they pressed Jump on time.

**Coyote Time** introduces a short invisible grace timer (typically **100ms–160ms**) that starts counting the instant a character walks off a ledge without jumping. Pressing Jump before that timer expires still executes a full grounded jump.

### Engineering Mechanics

1. Track `timeSinceGroundedMs` in your physics tick; reset to `0` whenever grounded and increment by `dt` while falling.
2. Allow jump execution if `isGrounded || (!hasJumped && timeSinceGroundedMs <= 150)`.
3. Immediately consume the grace window (`hasJumped = true`) on jump so players can never double-jump off a cliff.
4. Pair with **Jump Buffering** (remembering an early jump press 100ms before landing) for unmistakably crisp controls.

## Symptom Triggers & Multilingual Aliases

- **EN**: make jumps feel responsive, platformer controls feel sticky, unfair cliff edges, game feel, input forgiveness, grace period, jump timing, kinesthetics
- **ZH**: 跳跃宽限、土狼时间、走下悬崖跳不起来、平台跳跃手感差、跳跃手感卡顿、边缘起跳失败、延迟起跳、动作游戏手感
