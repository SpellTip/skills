# Film Grain (胶片颗粒) — Reference Specification

- **Canonical Slug**: `film-grain`
- **Spell No.**: `#208`
- **Chapter**: CH. I · Visual Craft (视觉工艺)
- **Aliases**: 胶片颗粒 · フィルムグレイン
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/film-grain
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/film-grain
- **Live Markdown API**: https://spelltip.com/api/spells/film-grain.md

## Core Insight

Dark gradients looking like banded plastic? Composite subtle zero-mean Film Grain via SVG feTurbulence.

> 中文要点：暗色渐变发平发假还带色阶断层？用 SVG feTurbulence 叠加零均值胶片颗粒，瞬间注入实体质感。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Add subtle analog film grain texture over this flat dark gradient so it stops looking banded and plastic.
> 给这个平渐变暗色背景加一层细腻的胶片噪点颗粒，消除断层塑料感，但别把文字弄糊。

### Canonical Prompt Spec (After)

```text
Add a zero-dependency CSS Film Grain overlay using an inline SVG feTurbulence fractalNoise (baseFrequency 0.78, numOctaves 3, desaturated) encoded as a data URI background on a pointer-events: none ::after layer with mix-blend-mode: overlay and 0.05–0.07 opacity—eliminating 8-bit gradient banding with zero luminance drift and zero blur on foreground typography.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Inspect a moody dark twilight gradient card with crisp foreground serif typography.
- **CAST: OFF (Default Failure)**: Pure 8-bit color channels quantize into harsh staircase bands and a sterile plastic finish.
- **CAST: ON (With Film Grain)**: Zero-mean monochrome SVG feTurbulence composited in overlay mode obliterates banding while typography stays razor-sharp.

## Engineering Notes

Pure digital gradients in 8-bit color often look sterile, synthetic, and visibly banded across large skies or dark hero surfaces. **Film Grain** composites fine, zero-mean monochrome micro-noise post-render to break quantization banding and add tactile print warmth while leaving foreground typography razor-sharp.

### Engineering Mechanics

1. Generate **zero-mean monochrome noise** via inline SVG `<feTurbulence type="fractalNoise" baseFrequency="0.78" numOctaves="3" stitchTiles="stitch">` (desaturated with `feColorMatrix type="saturate" values="0"`) encoded as a CSS data URI.
2. Composite over surfaces with `mix-blend-mode: overlay` (or `soft-light`) at restrained opacity (**`4%–8%`** on production cards; higher only for stylized editorial posters) so average luminance never drifts.
3. Apply grain strictly as a `pointer-events: none` top overlay **without blurring** the underlying container, keeping headlines and 1px hairlines razor-sharp.
4. Keep grain static in screen space (no 60fps jitter loop) and honor `prefers-reduced-motion` to prevent shimmer fatigue.

## Symptom Triggers & Multilingual Aliases

- **EN**: css film grain, svg feturbulence noise css, grainy gradient css, fix gradient banding css, paper noise texture css, analog grain overlay
- **ZH**: 胶片颗粒 CSS、噪点渐变纹理、SVG feTurbulence 噪点、消除渐变断层、画面太像塑料、复古胶片质感
