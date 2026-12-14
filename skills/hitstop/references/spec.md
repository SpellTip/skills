# Hitstop (顿帧) — Reference Specification

- **Canonical Slug**: `hitstop`
- **Spell No.**: `#015`
- **Chapter**: CH. III · Game Feel (游戏手感)
- **Aliases**: 顿帧 · ヒットストップ
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/hitstop
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/hitstop
- **Live Markdown API**: https://spelltip.com/api/spells/hitstop.md

## Core Insight

Why Street Fighter and Hollow Knight punches feel impossibly heavy: freezing both fighters for 65ms—Hitstop.

> 中文要点：为什么街霸和空洞骑士的一刀砍上去拳拳到肉？命中瞬间定格 65ms 的秘密，叫 Hitstop。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Make the melee sword attacks feel heavier and more impactful when hitting enemies.
> 让这个近战挥剑攻击打中敌人时更有打击感和厚重感。

### Canonical Prompt Spec (After)

```text
Add Hitstop (impact freeze) to melee combat: freeze attacker/target animation frames and world physics for 65ms on hit while keeping the input buffer active, invert or flash the contact silhouette during the freeze window, and release a damped 4px camera micro-shake plus directional spark burst when hitstopRemainingMs reaches zero.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Land a heavy melee strike on a target and inspect the exact frames of contact.
- **CAST: OFF (Default Failure)**: The blade passes smoothly through the enemy with zero pause, making heavy strikes feel weightless like cutting air.
- **CAST: ON (With Hitstop)**: Freezing attacker and target poses for 65ms on impact (while keeping input buffered) followed by micro-shake and sparks sells visceral kinetic weight.

## Engineering Notes

When a sword swing passes straight through an enemy without pausing, the player's eye barely registers contact — even if damage numbers pop up. **Hitstop** (also called impact freeze or hitlag) holds the exact frame of collision for **40ms–80ms** before releasing recoil, sparks, and follow-through.

That brief pause gives the brain time to read the silhouette of impact and makes the subsequent release feel explosive rather than floaty.

### Engineering Mechanics

1. Maintain a dedicated `hitstopRemainingMs` timer on your simulation loop; while `> 0`, freeze character animation frames and world physics.
2. Keep the **input buffer alive** during hitstop so follow-up dodges or combo presses are queued, never dropped.
3. Pair the frozen contact frame with a high-contrast flash or silhouette inversion so the strike point is unmistakable in 1 frame.
4. Release a damped **camera micro-shake** (3–6px) and directional spark burst the instant `hitstopRemainingMs` hits zero.

## Symptom Triggers & Multilingual Aliases

- **EN**: impact freeze, hitlag, melee combat feels floaty, heavy sword weight, camera shake on hit, game feel, combat juice, action feedback
- **ZH**: 顿帧、打击感、命中停顿、挥剑轻飘穿模、重击没有重量感、动作游戏手感、震屏反馈、受击定格
