# Magnetic Cursor (磁吸按钮) — Reference Specification

- **Canonical Slug**: `magnetic-button`
- **Spell No.**: `#339`
- **Chapter**: CH. II · Interaction Craft (交互工艺)
- **Aliases**: 磁吸按钮 · マグネットボタン
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/magnetic-button
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/magnetic-button
- **Live Markdown API**: https://spelltip.com/api/spells/magnetic-button.md

## Core Insight

Why boutique site buttons subtly pull toward your pointer before you click: Magnetic Cursor.

> 中文要点：顶级官网的按钮为什么像带引力一样贴着鼠标轻吸附？叫 Magnetic Cursor。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Make this primary CTA button subtly attract toward the mouse cursor like high-end agency websites.
> 让这个主按钮像顶级设计工作室官网一样，鼠标靠近时有微微吸过去跟着动的引力质感。

### Canonical Prompt Spec (After)

```text
Implement a Magnetic Cursor button effect: compute pointer offset relative to the button’s resting (untransformed) center inside a soft proximity field, pull the outer shell up to 12px and the inner label an extra +4px for dual-layer parallax using GPU translate3d, animate attraction and release with a damped spring (stiffness 240, damping 15.5) for crisp elastic snapback, and disable on coarse touch pointers or prefers-reduced-motion.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Sweep the pointer across the perimeter halo around a primary CTA button, then exit.
- **CAST: OFF (Default Failure)**: The button stays completely rigid until the cursor touches its exact border, switching flatly on hover.
- **CAST: ON (With Magnetic Cursor)**: The outer frame pulls up to 12px toward the pointer with +4px inner text parallax and snaps back via an underdamped spring on exit.

## Engineering Notes

Ordinary web buttons sit frozen until the exact pixel your cursor crosses their border—feeling stiff and oblivious to human intent. A **Magnetic Cursor** (magnetic button) wraps primary CTAs in an invisible proximity field so the button subtly leans toward an approaching pointer, amplifies depth with **dual-layer text parallax**, and springs cleanly back to rest the instant you leave.

### Engineering Mechanics

1. Measure pointer offset `(dx, dy)` from the button's resting center inside an expanded elliptical proximity halo (e.g., `rx ≈ 128px, ry ≈ 72px`)—using the **untransformed anchor rect** so moving the button never creates feedback-loop jitter.
2. Clamp displacement through a smooth falloff curve to a restrained maximum (**`8–12px`** on the outer frame) so the target invites the click without running away from the pointer.
3. Add **dual-layer inner parallax**: translate the inner label/icon slightly further (**`+4px`** relative to the outer shell, `16px` total) to sell tactile physical depth.
4. Drive both layers on the compositor (`translate3d`) with an **underdamped spring** (`stiffness ≈ 235–280, damping ≈ 15`) so release settles with a lively elastic snapback, and disable attraction automatically for `pointer: coarse` touch devices and `prefers-reduced-motion`.

## Symptom Triggers & Multilingual Aliases

- **EN**: magnetic cursor, magnetic button, button pulls toward mouse, dual layer parallax hover, awwwards button hover, pointer attraction spring
- **ZH**: 磁吸按钮、引力光标、按钮跟着鼠标动、鼠标吸附效果、双层视差按钮、高级官网按钮
