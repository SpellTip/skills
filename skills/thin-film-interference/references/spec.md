# Thin-Film Interference (薄膜干涉) — Reference Specification

- **Canonical Slug**: `thin-film-interference`
- **Spell No.**: `#204`
- **Chapter**: CH. I · Visual Craft (视觉工艺)
- **Aliases**: 薄膜干涉 · 薄膜干渉
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/thin-film-interference
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/thin-film-interference
- **Live Markdown API**: https://spelltip.com/api/spells/thin-film-interference.md

## Core Insight

Stop slapping a static rainbow gradient on holographic cards—real iridescent shift comes from Thin-Film Interference.

> 中文要点：别再往镭射卡片上贴写死的彩虹渐变——随角度漂移的真实全息虹彩，叫 Thin-Film Interference。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Make this foil card shimmer with realistic iridescent colors that shift as I tilt it, not a flat rainbow gradient.
> 让这张卡片随鼠标倾斜泛出真实的镭射全息反光色带，别像贴了一张死彩虹渐变图。

### Canonical Prompt Spec (After)

```text
Render iridescent holographic sheen using Thin-Film Interference: couple pointer-driven 3D perspective tilt to optical path difference delta = 2 * nFilm * thicknessNm * cos(thetaT) + lambda/2 (nFilm = 1.38, thickness 180-900nm), evaluate spectral reflectance across R/G/B wavelengths (650/532/460nm) to drive live Newton interference bands across the surface plus a matching uniform-thickness swatch, and desaturate gracefully toward silver past 1100nm.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Tilt the foil card across viewing angles, then step film thickness from 310nm up to 1280nm.
- **CAST: OFF (Default Failure)**: Contour rings and optical metrics update, yet the specimen surface remains flat monochrome.
- **CAST: ON (With Thin-Film Interference)**: Computed Newton interference bands glide smoothly across the 3D-tilting foil, matching the adjacent uniform-thickness patch and desaturating to silver at 1280nm.

## Engineering Notes

Slapping a static linear rainbow gradient onto a holographic card, soap bubble, or oil slick always looks printed on because real iridescence shifts wavelength continuously with nanometer film thickness and viewing incidence angle. **Thin-Film Interference** computes constructive and destructive wave interference between top and bottom film reflections.

### Engineering Mechanics

1. Compute optical path difference `Δ = 2 · n_film · d · cos(θ_t) + λ / 2` using film refractive index `n_film ≈ 1.33–1.50`, thickness `d ∈ [150nm, 900nm]`, and refracted angle `θ_t` via Snell's law.
2. Evaluate reflectance intensity `R(λ) ∝ cos²(π · Δ / λ)` across representative red/green/blue wavelengths (`650nm, 532nm, 460nm`) or sample a precomputed spectral interference LUT.
3. Ensure physical consistency: uniform thickness `d` at a fixed angle yields one solid interference hue, whereas a wedge thickness gradient sweeps Newton's color bands smoothly across space as the card tilts in 3D.
4. Attenuate chroma toward neutral silver-white at large thicknesses (`d > 1100nm`) where overlapping high-order interference orders desaturate naturally.

## Symptom Triggers & Multilingual Aliases

- **EN**: thin film interference, holographic card, iridescence, holographic foil, soap bubble shader, oil slick reflection, newton rings, 3d tilt foil card
- **ZH**: 薄膜干涉、全息镭射卡、闪卡特效、镭射反光、肥皂泡像贴了彩虹、油膜颜色不会变、虹彩效应、牛顿色带
