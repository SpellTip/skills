# Rubber-Banding (阻尼回弹) — Reference Specification

- **Canonical Slug**: `rubber-banding`
- **Spell No.**: `#041`
- **Chapter**: CH. II · Interaction Craft (交互工艺)
- **Aliases**: 阻尼回弹 · ラバーバンド
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/rubber-banding
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/rubber-banding
- **Live Markdown API**: https://spelltip.com/api/spells/rubber-banding.md

## Core Insight

Why iOS lists stretch softly at the end instead of slamming into a brick wall: Rubber-Banding.

> 中文要点：苹果列表拉到尽头不会生硬撞墙，而是带着越来越紧的弹性回弹——这叫 Rubber-Banding。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Add smooth iOS-style elastic overscroll bounce when pulling past the top or bottom of a list.
> 给这个列表加上类似 iOS 的拉到头弹性回弹效果，别像撞墙一样死停。

### Canonical Prompt Spec (After)

```text
Implement iOS-style Rubber-Banding overscroll: map raw past-edge drag x via the invertible hyperbolic curve d = (x * 0.55 * H) / (x * 0.55 + H), drive release with a critically damped spring (stiffness 285, damping 31) back to 0 without oscillation, and render via GPU translate3d with touch-none pointer capture so mid-rebound grabs resume seamlessly.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Drag a scrollable list past its top or bottom boundary and release.
- **CAST: OFF (Default Failure)**: Motion slams dead at scroll = 0 with zero yield, making the interface feel frozen or stuck.
- **CAST: ON (With Rubber-Banding)**: Asymptotic resistance y = (x · c · d) / (d + c · x) absorbs overscroll smoothly and a critically damped spring settles it cleanly back to 0.

## Engineering Notes

When a mobile list hits top or bottom and abruptly refuses all further movement, users momentarily wonder whether the screen froze. **Rubber-Banding** translates extra drag distance through a diminishing asymptotic curve so the edge visibly yields while communicating firm physical tension.

Releasing the gesture hands off to a **critically damped spring** that settles back to `offset = 0` quickly with zero jittery oscillation.

### Engineering Mechanics

1. Map raw overscroll distance `x` through the classic iOS hyperbolic curve: `d = (x · c · H) / (x · c + H)` with resistance constant `c ≈ 0.55` and viewport height `H`.
2. Keep the formula **invertible** (`x = (d · H) / (c · (H - d))`) so grabbing the list mid-rebound resumes smoothly without jumping.
3. Drive release with a **critically damped spring** (e.g., `stiffness ≈ 285`, `damping ≈ 31`) that snaps home fast without bouncing past zero.
4. Apply transforms via `translate3d(0, offset, 0)` on the compositor layer with `touch-none` on the capture surface for locked 60–120fps feel.

## Symptom Triggers & Multilingual Aliases

- **EN**: overscroll bounce, elastic scroll, ios pull resistance, hard scroll wall, spring rebound, touch physics, native gesture feel, hyperbolic damping
- **ZH**: 阻尼回弹、下拉回弹、越界弹性、滚到头撞墙、iOS 回弹手感、阻尼拉伸、临界阻尼弹簧、原生滚动物理
