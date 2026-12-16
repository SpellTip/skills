# Odometer Roll (里程表滚数) — Reference Specification

- **Canonical Slug**: `odometer-roll`
- **Spell No.**: `#309`
- **Chapter**: CH. II · Interaction Craft (交互工艺)
- **Aliases**: 里程表滚数 · オドメーターロール
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/odometer-roll
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/odometer-roll
- **Live Markdown API**: https://spelltip.com/api/spells/odometer-roll.md

## Core Insight

Roll each changed digit vertically inside fixed-width tabular drums so increments, decrements, and 999 → 1,000 carries read in a glance.

> 中文要点：在等宽锁列滚筒中仅滚动发生变化的数位，让数值涨跌方向与 999 → 1,000 级联进位一眼可读。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Animate this numeric counter like a mechanical odometer so digits roll up on increments, down on decrements, and wrap 9 to 0 smoothly without jitter.
> 给这个数字计数器做成机械里程表滚数效果：加一时向上滚、减一时向下滚，999 到 1,000 级联顺滑进位且绝不反向倒滚和横向抖动。

### Canonical Prompt Spec (After)

```text
Implement a mechanical Odometer Roll counter: lock digit column widths with font-variant-numeric: tabular-nums inside 1lh overflow-hidden apertures, drive only changed columns along unwrapped continuous wheel coordinates using signed modular carry deltas (+((newD - oldD + 10) % 10) on increment, -((oldD - newD + 10) % 10) on decrement) so 9->0 wraps forward rather than rewinding, stagger multi-column carries ~35ms right-to-left, snap under prefers-reduced-motion, and keep decorative reels aria-hidden beside a single aria-live formatted readout.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Step the counter from 000,999 by +1 to 001,000, jump +247, then step back down across the borrow boundary.
- **CAST: OFF (Default Failure)**: Digits flash abruptly from 000,999 to 001,000 in a single frame—hiding whether the metric rose or fell and revealing zero carry motion.
- **CAST: ON (With Odometer Roll)**: Only changed tabular columns roll through 9→0 upward with a 36ms right-to-left brass carry wave and cylindrical shading, reversing cleanly downward on decrements.

## Engineering Notes

Swapping a metric string from `000,999` to `001,000` in a single paint flashes digits without conveying whether the counter climbed or dropped—and naive CSS `0–9` strips glitch backward nine steps across every `9 → 0` carry. An **Odometer Roll** drives each changed column along an unwrapped directional reel locked to `tabular-nums` width so carries ripple smoothly upward and borrows reverse cleanly downward.

### Engineering Mechanics

1. **Lock Geometry with `tabular-nums` & Fixed Slots**: pair `font-variant-numeric: tabular-nums` with fixed-width `1lh` masked digit apertures so commas, units, and neighboring labels maintain `0px` horizontal jitter.
2. **Directional Carry Wrapping (`9 → 0` Upward, `0 → 9` Downward)**: advance each changed digit by its minimal signed wrap distance (`+((newD - oldD + 10) % 10)` on increment, `-((oldD - newD + 10) % 10)` on decrement) along an unwrapped wheel index so `9 → 0` rolls `+1` forward instead of snapping backward through `8..1`.
3. **Move Only Changed Columns with Right-to-Left Carry Stagger**: keep unchanged leading digits rock-steady and stagger active columns by `30–40ms` from ones outward so multi-digit carries read like real coupled brass drums.
4. **Accessible Single Readout & Reduced-Motion Snap**: mark decorative digit reels `aria-hidden="true"`, announce the plain formatted number once via `aria-live="polite"`, and snap instantly under `prefers-reduced-motion: reduce`.

## Symptom Triggers & Multilingual Aliases

- **EN**: odometer roll, rolling number counter, numberflow animation, animated digit reel, 999 to 1000 carry animation, mechanical counter ui
- **ZH**: 里程表滚数、数字滚动动效、滚筒数字翻牌、计数器进位滚动、NumberFlow 数字动画、等宽数字滚轮
