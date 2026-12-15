# Floyd–Steinberg Dithering (误差扩散抖动) — Reference Specification

- **Canonical Slug**: `floyd-steinberg-dithering`
- **Spell No.**: `#239`
- **Chapter**: CH. I · Visual Craft (视觉工艺)
- **Aliases**: 误差扩散抖动 · フロイド–スタインバーグ誤差拡散
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/floyd-steinberg-dithering
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/floyd-steinberg-dithering
- **Live Markdown API**: https://spelltip.com/api/spells/floyd-steinberg-dithering.md

## Core Insight

Want organic 1-bit stippled shading without visible Bayer grid tiles? Diffuse quantization error with Floyd–Steinberg.

> 中文要点：想做出没有规则网格纹、像版画般自然的 1-bit 黑白渐变？用 Floyd–Steinberg 误差扩散抖动。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Convert this shaded sphere and gradient into organic 1-bit retro halftone dots without a repetitive grid pattern.
> 把这个带光照的球体和渐变转成 1-bit 复古点阵版画效果，不要有死板的棋盘格规律纹。

### Canonical Prompt Spec (After)

```text
Implement Floyd–Steinberg error-diffusion dithering in linear luminance: quantize each pixel to the nearest palette color, compute err = oldVal - newVal, and diffuse err to right (+7/16), bottom-left (+3/16), bottom (+5/16), and bottom-right (+1/16) neighbors (optionally with serpentine row scanning to prevent diagonal worm artifacts); use for static art/e-ink rather than animated shaders.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Orbit a light across a shaded sphere and vertical tonal strip rendered in strict 1-bit ink.
- **CAST: OFF (Default Failure)**: Hard thresholding (> 0.5) collapses the entire tonal gradient into one abrupt black-and-white cliff.
- **CAST: ON (With Floyd–Steinberg Dithering)**: Diffusing rounding error across 7/16, 3/16, 5/16, 1/16 neighbors reconstructs continuous organic 1-bit shading with zero grid tiling.

## Engineering Notes

Hard 1-bit thresholding turns smooth lighting into stark black-and-white silhouettes, while ordered Bayer matrices leave recognizable repeating crosshatch tiles on photographs. **Floyd–Steinberg Dithering** scans pixels left-to-right and distributes each pixel's rounding error to four unvisited neighbors (`7/16`, `3/16`, `5/16`, `1/16`), producing organic photographic stippling from only two ink values.

### Engineering Mechanics

1. Work in linear luminance `L ∈ [0, 1]` on a float buffer; quantize each pixel to the nearest palette entry (`newVal = oldVal >= 0.5 ? 1 : 0`) and compute signed error `err = oldVal - newVal`.
2. Propagate `err` forward to the four unvisited neighbors using the canonical weights summing to `16/16`: right `+7/16`, bottom-left `+3/16`, bottom `+5/16`, bottom-right `+1/16`.
3. Use **serpentine scanning** (alternating left-to-right and right-to-left on odd rows) for photographic exports to eliminate diagonal "worm" artifacts in flat mid-tones.
4. Reserve Floyd–Steinberg for **static images, e-ink displays, thermal printers, and editorial illustrations**—for real-time 60fps shaders or scrolling UI animations, prefer temporally stable ordered **Bayer Dithering** so pixels never boil.

## Symptom Triggers & Multilingual Aliases

- **EN**: floyd steinberg dithering, error diffusion dithering, 1-bit stipple halftone, e-ink dithering algorithm, bayer vs floyd steinberg, canvas dithering js
- **ZH**: Floyd-Steinberg 抖动、误差扩散抖动、1-bit 版画点阵、墨水屏抖动算法、二值化保留灰阶、Canvas 误差扩散
