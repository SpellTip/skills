# Halftone Screening (半调网点) — Reference Specification

- **Canonical Slug**: `halftone-screening`
- **Spell No.**: `#210`
- **Chapter**: CH. I · Visual Craft (视觉工艺)
- **Aliases**: 半调网点 · ハーフトーン網点
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/halftone-screening
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/halftone-screening
- **Live Markdown API**: https://spelltip.com/api/spells/halftone-screening.md

## Core Insight

Keep dot pitch and 45° screen angle locked while scaling each circle’s radius by √(1 - L) so pure ink reproduces continuous sculpted shading.

> 中文要点：锁死 45° 旋转网屏与恒定网距，仅按 √(1 - L) 缩放圆点半径，用单色纯墨织出极具印刷雕塑感的连续明暗。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Turn this shaded graphic into a crisp 45-degree newspaper or Risograph halftone dot screen with variable dot sizes.
> 把这个立体光影做成复古报纸或 Risograph 孔版印刷的 45° 大小半调网点效果，亮部针尖小点、暗部大圆墨点。

### Canonical Prompt Spec (After)

```text
Render continuous tones with rotated Halftone Screening: transform coordinates onto a fixed-pitch lattice tilted 45deg (or 15deg + 45deg with multiply blending for two-ink Risograph), sample cell luminance L, compute area-preserving dot radius r = rMax * Math.sqrt(clamp(1 - L, 0, 1)) with rMax ≈ 0.67 * pitch so shadow dots merge cleanly while midtones stay crisp, and render anti-aliased circles via Canvas, SVG, or GLSL smoothstep.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Orbit the key light across the sculpted press sphere and 0%–100% density wedge, or press Space to switch between 45° Newsprint, 15°/45° Riso, and Gold Foil.
- **CAST: OFF (Default Failure)**: Hard 1-bit thresholding (L < 0.50) collapses the entire shaded sphere and density wedge into a flat black-and-white cutout with zero midtones.
- **CAST: ON (With Halftone Screening)**: Fixed-pitch circles rotated 45° grow smoothly by r = rMax · √(1 - L) from pinpoint highlights to overlapping shadow pools, restoring sculpted newsprint volume with pure single ink.

## Engineering Notes

Hard 1-bit thresholding splits continuous lighting into harsh black-and-white silhouettes, while square pixel dithers always reveal an orthogonal grid. Classic newsprint and Risograph **Halftone Screening** holds cell spacing and screen angle fixed while modulating each circle's radius by the square root of ink darkness so circular area (`πr²`) tracks continuous luminance linearly.

### Engineering Mechanics

1. **Rotate the Lattice Off-Axis (`45°` Monochrome / `15° + 45°` Duotone)**: human vision spots horizontal and vertical alignments immediately; tilting a single-ink screen `45°` (or offsetting a second Risograph/CMYK plate by `30°`) hides mechanical grid seams and eliminates moiré.
2. **Scale Radius by Square Root of Darkness (`r = rMax · √(1 - L)`)**: because circle area scales with `r²`, linear radius mapping makes midtones look washed-out—`√(1 - L)` ensures 50% gray covers exactly 50% of the cell area.
3. **Allow Controlled Shadow Bridging (`rMax ≈ 0.67 · pitch`)**: capping maximum radius slightly past half-pitch lets dark shadow circles kiss and merge smoothly toward solid ink at `100%` density while keeping `50%` midtones cleanly separated.
4. **Preserve Sub-Pixel Circularity**: draw vector SVG `<circle>` elements, Retina Canvas arcs, or GLSL `smoothstep(r - aa, r + aa, dist)` distance fields so tiny highlight pinpricks never alias into jagged squares.

## Symptom Triggers & Multilingual Aliases

- **EN**: halftone screening, halftone dots shader, 45 degree halftone pattern, risograph halftone effect, newspaper dot screen, svg halftone generator
- **ZH**: 半调网点、报纸网点效果、Risograph 半调、45度印刷网屏、CSS Canvas 半调点阵、漫画网点着色器
