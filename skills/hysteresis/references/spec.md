# Hysteresis (迟滞双阈值) — Reference Specification

- **Canonical Slug**: `hysteresis`
- **Spell No.**: `#406`
- **Chapter**: CH. II · Interaction Craft (交互工艺)
- **Aliases**: 迟滞双阈值 · ヒステリシス
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/hysteresis
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/hysteresis
- **Live Markdown API**: https://spelltip.com/api/spells/hysteresis.md

## Core Insight

Sticky header strobing wildly at the scroll threshold? Split it into a Hysteresis deadband.

> 中文要点：滚到临界点导航栏疯狂鬼畜闪烁？把单阈值拆成迟滞死区，一词根治。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Stop this sticky navbar from flickering rapidly between tall and compact when scrolling near the 100px threshold.
> 修复吸顶导航栏滚到 100px 临界点附近时，展开和收起疯狂来回闪烁鬼畜的问题。

### Canonical Prompt Spec (After)

```text
Eliminate sticky-header scroll strobing with Hysteresis: replace the single scrollY >= 100px threshold with paired state-dependent gates separated by a deadband (collapse when !collapsed && scrollY >= 116, expand only when collapsed && scrollY <= 84), sizing the deadband wider than the header height delta so tremors inside [84, 116] hold state with zero flickers.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Oscillate scroll position ±5px across the 100px boundary seven times.
- **CAST: OFF (Default Failure)**: A single 100px cutoff causes the sticky bar to strobe violently between expanded and collapsed on every wiggle.
- **CAST: ON (With Hysteresis)**: Splitting into 84px / 116px gates absorbs every tremor inside the deadband with zero state flips.

## Engineering Notes

Driving a sticky header collapse, scroll-spy badge, or gesture toggle from a single scalar cutoff (`scrollY >= 100`) turns tiny trackpad tremors—or the header's own height change—into violent strobing. **Hysteresis** introduces state memory by splitting one fragile line into two separated thresholds with a quiet **deadband** in between.

### Engineering Mechanics

1. Replace a single cutoff (`scrollY >= 100`) with **paired directional thresholds**—e.g., collapse only when scrolling past `T_high = 116px` and expand again only when retreating below `T_low = 84px`.
2. Make the transition a pure function of `(currentState, scrollY)`: any sample inside the `[84px, 116px]` **deadband** deterministically holds the current state with `0` flickers.
3. Size the deadband (`Δ = T_high - T_low`) strictly larger than the header's own height delta (`expandedH - collapsedH`) plus typical wheel/overscroll jitter so collapsing can never self-trigger re-expansion.
4. Fire CSS transitions, telemetry, and haptic callbacks **only on confirmed state edges**, never on raw scroll ticks.

## Symptom Triggers & Multilingual Aliases

- **EN**: hysteresis, deadband threshold, sticky header flickering, scroll threshold strobing, schmitt trigger ui, chattering switch state
- **ZH**: 迟滞双阈值、导航栏鬼畜闪烁、滚动临界点闪烁、迟滞死区、双阈值防抖、吸顶栏抖动
