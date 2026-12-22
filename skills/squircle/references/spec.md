# Squircle (超椭圆圆角) — Reference Specification

- **Canonical Slug**: `squircle`
- **Spell No.**: `#217`
- **Chapter**: CH. I · Visual Craft (视觉工艺)
- **Aliases**: 超椭圆圆角 · スーパー楕円
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/squircle
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/squircle
- **Live Markdown API**: https://spelltip.com/api/spells/squircle.md

## Core Insight

Stop asking AI for “softer corners”—Apple’s seamless icon shape is called a Squircle.

> 中文要点：别再跟 AI 说“圆角柔和一点”——苹果图标圆润不生硬的秘密，叫 Squircle。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Make these app icon rounded corners look smooth like iOS icons instead of regular CSS border-radius.
> 把图标圆角做成苹果 iOS 那种丝滑过渡的方圆形，别像普通圆角硬拼上去。

### Canonical Prompt Spec (After)

```text
Replace standard circular border-radius with a G2-continuous Squircle silhouette: use a quartic superellipse (|x/a|^4.5 + |y/b|^4.5 = 1) or iOS continuous-corner SVG clip-path (with CSS corner-shape: squircle progressive enhancement) so curvature ramps smoothly from 0 along straight edges into the corner with zero tangent kink, preserving concentric inner radii (rInner = rOuter - padding).
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Slide a tangent ruler around the top-right corner of the icon and read curvature in the loupe.
- **CAST: OFF (Default Failure)**: Where straight edge meets circular arc, curvature jumps instantaneously from zero to a fixed constant.
- **CAST: ON (With Squircle)**: A quartic superellipse eases gradually from flat edge into corner; overlaying the dashed circular arc reveals the smoother bend.

## Engineering Notes

Standard CSS `border-radius` glues a quarter-circle straight onto a flat line — curvature jumps instantaneously from `0` to `1/r` at the tangent point, creating a subtle visual "kink" that shines out on app icons and specular borders. A **Squircle** (quartic superellipse or iOS continuous corner) ramps curvature smoothly from zero so edges flow seamlessly into corners.

### Engineering Mechanics

1. Parameterize the contour using a **superellipse** `|x / a|^n + |y / b|^n = 1` (with exponent `n ≈ 4–5`) or Apple's continuous corner cubic-Bézier smoothing (`smoothing ≈ 0.6`) where straight sides ease into the bend earlier than circular arcs.
2. Achieve `G2` curvature continuity so specular highlights and tangent rulers glide around the corner without an instantaneous jump from flat (`κ = 0`) to constant arc (`κ = 1/r`).
3. Use native CSS `corner-shape: squircle` (where supported) with an SVG `clip-path` / precomputed Bézier path fallback for universal crispness on icons, avatars, and cards.
4. Maintain concentric nesting when placing squircles inside squircles by matching corner smoothing and offsetting inner radius by `padding` (`r_inner = max(0, r_outer - padding)`).

## What is CSS `corner-shape: squircle` browser support in 2026?

Native CSS `corner-shape: squircle` ships in **Chrome / Edge 139+** and **Safari 27.3 GA (released 2026-12-14)** (~**72.8% global caniuse coverage** as of Dec 2026), while **Firefox** ignores the property and falls back cleanly to standard circular `border-radius`. Because a squircle hugs the outer edges more tightly than a circular arc, scale `border-radius` by **~1.8×** inside `@supports (corner-shape: squircle)` and optionally gate SVG masks inside `@supports not (corner-shape: squircle)`.

| Browser Engine | 2026 Support Status | Production Strategy |
| --- | --- | --- |
| **Chrome / Edge 139+** | Native `corner-shape: squircle` & `superellipse()` | Zero-JS native CSS + ~1.8× radius compensation; keeps borders & box-shadows intact |
| **Safari 27.3+ (GA, 2026-12-14)** | Full native `corner-shape: squircle` support | Progressive enhancement; older Safari uses `border-radius` or `@supports` SVG mask |
| **Firefox (2026)** | No native `corner-shape` yet | Graceful fallback to `border-radius`, or `@supports not (corner-shape: squircle)` SVG fallback |

```css
.squircle-card {
  border-radius: 24px;
}

@supports (corner-shape: squircle) {
  .squircle-card {
    border-radius: calc(24px * 1.8); /* ~1.8× optical compensation */
    corner-shape: squircle; /* Chrome/Edge 139+, Safari 27.3 GA */
  }
}

/* Optional exact-parity SVG mask fallback for icons/avatars (clips outer box-shadow) */
/*
@supports not (corner-shape: squircle) {
  .squircle-card {
    mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cpath fill='%23000' d='M50 0C88 0 100 12 100 50C100 88 88 100 50 100C12 100 0 88 0 50C0 12 12 0 50 0Z'/%3E%3C/svg%3E");
    mask-size: 100% 100%;
  }
}
*/
```

## Performance guardrails for CSS & SVG squircles

- **Prefer native `corner-shape: squircle`** over SVG `clip-path` on dense card grids—`clip-path` clips outer `box-shadow` and adds mask compositing cost during scroll.
- **Never animate SVG `clip-path` path coordinates** per frame; animate `transform` and `opacity` instead.

## Symptom Triggers & Multilingual Aliases

- **EN**: superellipse, ios continuous corners, smooth rounded corners, corner smoothing, curvature continuity, app icon shape
- **ZH**: 超椭圆圆角、图标圆角像接上去、方形转弯太突然、苹果圆角、连续曲率圆角、超椭圆
