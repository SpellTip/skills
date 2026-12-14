# Bayer Dithering (拜耳有序抖动) — Reference Specification

- **Canonical Slug**: `bayer-dithering`
- **Spell No.**: `#209`
- **Chapter**: CH. I · Visual Craft (视觉工艺)
- **Aliases**: 拜耳有序抖动 · ベイヤーディザリング
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/bayer-dithering
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/bayer-dithering
- **Live Markdown API**: https://spelltip.com/api/spells/bayer-dithering.md

## Core Insight

How Obra Dinn and Playdate shade lush gradients with just two colors: a 4×4 Bayer Dithering matrix.

> 中文要点：《奥伯拉丁的回归》和复古掌机只用黑白两色就能画出细腻光影的秘密，叫 Bayer Dithering。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Turn this shaded monochrome moon into a crisp retro 1-bit pixel dither gradient.
> 把这个黑白渐变的月亮做成清晰有层次的复古 1-bit 像素点阵风格。

### Canonical Prompt Spec (After)

```text
Quantize the continuous luminance shading using 4x4 ordered Bayer Dithering: normalize the 4x4 Bayer matrix M[y & 3][x & 3] to (M + 0.5) / 16, evaluate against linear-space pixel luminance (linearLum > threshold) to output crisp 1-bit bone/charcoal pixels, and render with integer scaling (image-rendering: pixelated) so the periodic pattern stays sharp during motion.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Sweep the light source across the lunar face and freeze on the terminator line.
- **CAST: OFF (Default Failure)**: A single hard luminance threshold slices the moon abruptly into flat black and flat white.
- **CAST: ON (With Bayer Dithering)**: A 4×4 threshold matrix renders a sparse-to-dense ordered dot cadence whose repeating period stays countable at 4× zoom.

## Engineering Notes

Cutting a shaded moon or gradient through a single hard luminance threshold (`L > 0.5`) collapses all subtle lighting into a harsh two-tone blob. **Bayer Dithering** replaces the fixed cutoff with a spatially repeating threshold matrix so pixel density encodes apparent midtones with crisp, retro-editorial precision and zero temporal flicker.

### Engineering Mechanics

1. Tile the canonical **4×4 Bayer matrix** `M[y & 3][x & 3]` normalized to `(M + 0.5) / 16` (producing 17 distinct perceptual tone steps from solid ink to solid paper).
2. Convert sRGB luminance to **linear light** before comparing `linearLum > threshold` so midtone density matches human perception instead of crushing shadows dark.
3. Prefer ordered Bayer matrices over Floyd-Steinberg error diffusion for interactive or animated canvases — deterministic per-pixel lookup is O(1) GPU-parallel and never causes crawling "ants" during motion.
4. Render at integer pixel scaling (`image-rendering: pixelated`) so the repeating 4×4 crosshatch cadence stays crisp rather than muddy.

## Symptom Triggers & Multilingual Aliases

- **EN**: ordered dithering, 1-bit shading, pixel gradient banding, retro mac dither, 4x4 threshold matrix, playdate dither
- **ZH**: 拜耳有序抖动、黑白渐变断层、像素月亮没有层次、有序抖动、1-bit 点阵、像素抖动
