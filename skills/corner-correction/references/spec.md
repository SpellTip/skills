# Corner Correction (边角修正) — Reference Specification

- **Canonical Slug**: `corner-correction`
- **Spell No.**: `#103`
- **Chapter**: CH. III · Game Feel (游戏手感)
- **Aliases**: 边角修正 · コーナー補正
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/corner-correction
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/corner-correction
- **Live Markdown API**: https://spelltip.com/api/spells/corner-correction.md

## Core Insight

Why Celeste never bonks your head when your helmet grazes a brick corner—that 6px slip is Corner Correction.

> 中文要点：为什么《蔚蓝》起跳头顶擦到砖角从不被硬生生撞下来？顺滑绕开那几像素的秘技叫 Corner Correction。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Stop the character from bonking their head and falling when barely clipping the corner of an overhead block.
> 角色起跳时头顶稍微擦到上面砖块的一点边角就被撞下来，帮我把边缘擦碰做宽容点。

### Canonical Prompt Spec (After)

```text
Add upward Corner Correction (head-bonk nudging) to the 2D character physics: when ascending (vy < 0) and hitting a ceiling, test whether only the outer-left or outer-right top corner is blocked while the opposite side is clear; probe outward in 1px steps up to maxCornerNudgePx = 6–8px, and if a clear lane exists, translate x around the corner while preserving 100% of vy rather than zeroing vertical velocity.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Jump with a 4px corner overlap against an overhanging brick, then replay jumping from directly underneath.
- **CAST: OFF (Default Failure)**: Both jumps slam into the ceiling corner, zeroing upward velocity and dropping the hero straight down.
- **CAST: ON (With Corner Correction)**: Probing within 8px nudges the grazing jump smoothly around the corner to clear the ledge, while the centered jump still bonks solid stone.

## Engineering Notes

In tile-based platformers, clipping the outermost **1–6 pixels** of an overhanging brick kills the player's entire vertical velocity and drops them straight down — a collision that feels pedantic rather than earned. **Corner Correction** (head-bonk nudging, famously tuned in *Celeste* and *Mario*) detects single-edge ceiling grazes and slides the character smoothly around the corner.

### Engineering Mechanics

1. Trigger strictly during upward motion (`vy < 0`) when a top-edge collision check hits solid overhead geometry.
2. Cast inner and outer corner probes on both top-left and top-right edges; proceed only when **strictly one outer corner** is obstructed while the opposite side is clear.
3. Search outward in `1px` steps up to `maxCornerNudgePx` (typically **4px–8px**, or ~20–35% of collider half-width) for a collision-free `x` position.
4. When clear space is found, translate `x` onto the unobstructed lane and preserve `100%` of `vy`; if jumping from directly beneath solid stone, zero `vy` normally.

## Symptom Triggers & Multilingual Aliases

- **EN**: corner correction, head bonk on brick corner, clipping ceiling edge ruins jump, corner nudging celeste, forgiving ceiling collision, stuck on tile corners
- **ZH**: 边角修正、撞角修正、起跳总磕砖角、头顶擦边就掉下来、挤角宽容、平台边缘防卡死
