# Spring Physics (弹簧物理) — Reference Specification

- **Canonical Slug**: `spring-overshoot`
- **Spell No.**: `#340`
- **Chapter**: CH. II · Interaction Craft (交互工艺)
- **Aliases**: 弹簧物理 · スプリング物理
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/spring-overshoot
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/spring-overshoot
- **Live Markdown API**: https://spelltip.com/api/spells/spring-overshoot.md

## Core Insight

AI’s ease-in-out modals feel like stiff slides? Real Spring Physics gives them living momentum.

> 中文要点：AI 写的 ease-in-out 弹窗像死板 PPT？换成带过冲的弹簧物理，打断也能顺滑衔接。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Replace the stiff CSS ease-in-out animation on this panel with lively spring motion that feels smooth even when interrupted mid-way.
> 把这个面板死板的 ease-in-out 动画换成灵动的弹簧物理，带一点自然过冲，而且中途反复点也不会卡顿折断。

### Canonical Prompt Spec (After)

```text
Replace duration-based CSS ease-in-out with real interruptible Spring Physics: drive position with a harmonic spring (stiffness: 260, damping: 16, mass: 1) so the element settles with subtle organic overshoot (~10%), preserve live velocity v whenever the target reverses mid-flight for zero velocity kinks, and animate strictly on GPU transforms.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Fire a sliding panel from 0% to 100% and interrupt it mid-flight by reversing the target.
- **CAST: OFF (Default Failure)**: Duration-based ease-in-out resets velocity to zero on interruption, creating a sharp mechanical kink with zero overshoot.
- **CAST: ON (With Spring Physics)**: A harmonic spring (stiffness 260, damping 16) preserves live velocity through a smooth turnaround arc and settles with ~10% organic overshoot.

## Engineering Notes

Time-based CSS `ease-in-out` transitions assume every motion starts from dead zero velocity and finishes on a rigid stopwatch. The moment a user reverses or interrupts a drawer mid-flight, duration-based easing **snaps velocity to zero**, creating a jarring mechanical kink. **Spring Physics** replaces fixed durations with Hooke's law (`stiffness`, `damping`, `mass`)—delivering organic overshoot and **100% interruptible velocity continuity**.

### Engineering Mechanics

1. Model motion with a real harmonic oscillator: `F = -k * (x - target) - c * v` (e.g., **`stiffness = 260, damping = 16, mass = 1`** for a lively ~10–12% tactile overshoot that settles cleanly).
2. **Preserve live velocity on interruption**: when the target flips mid-flight (`100% → 0%`), simply change `target` without resetting `v`—momentum bends smoothly into a natural turnaround arc with zero velocity discontinuity.
3. Step integration on a fixed physics sub-step (or closed-form analytical spring solution) so spring feel stays identical across 60Hz, 120Hz ProMotion, and variable frame rates.
4. Use **slightly underdamped springs** (`ζ ≈ 0.5–0.7`) for playful popovers, pills, and toggles; switch to **critically damped springs** (`ζ ≈ 1.0`) for large sheets and navigation panels that shouldn't bounce.

## Symptom Triggers & Multilingual Aliases

- **EN**: spring physics, spring overshoot, interruptible animation, ease-in-out feels stiff, framer motion spring, velocity preserving animation
- **ZH**: 弹簧物理、弹簧过冲、打断动画卡顿、ease-in-out 死板、动效弹性过冲、可打断动画
