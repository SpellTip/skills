# OKLCH (感知均匀色域) — Reference Specification

- **Canonical Slug**: `oklch`
- **Spell No.**: `#211`
- **Chapter**: CH. I · Visual Craft (视觉工艺)
- **Aliases**: 感知均匀色域 · OKLCH 知覚均等色空間
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/oklch
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/oklch
- **Live Markdown API**: https://spelltip.com/api/spells/oklch.md

## Core Insight

Yellow badges blinding bright while blue sinks dark in HSL? Lock perceptual lightness with OKLCH.

> 中文要点：HSL 换色相后黄色刺眼、蓝色发黑？用 OKLCH 锁死感知明度，让全色板视觉重量严丝合缝。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Fix our colored status tags and theme palette so yellow, green, and blue all look equally bright with uniform contrast.
> 修一下这套彩色标签和主题色板，别让黄色太亮刺眼、蓝色太暗看不清字，要求视觉重量一致。

### Canonical Prompt Spec (After)

```text
Define the semantic badge and theme palette in CSS Color 4 OKLCH: lock perceptual lightness L = 0.72 and gamut-safe chroma C = 0.13 across all hue angles (oklch(0.72 0.13 var(--hue))) so rotating hues preserves flat perceived lightness and uniform WCAG contrast, deriving hover/active variants via CSS relative colors oklch(from var(--accent) calc(l + 0.06) c h).
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Rotate a 6-hue palette slider across warm yellow and cool blue swatches while tracking perceived L*.
- **CAST: OFF (Default Failure)**: HSL(H 85% 55%) swings perceived L* by 0.39—yellow blinds white while blue collapses dark, breaking label legibility.
- **CAST: ON (With OKLCH)**: OKLCH(0.72 0.13 H) locks perceived L* flat (ΔL = 0.00) across every hue so every badge carries equal visual weight.

## Engineering Notes

In HSL, setting `L = 55%` produces blindingly bright yellow alongside heavy dark blue—breaking WCAG text contrast and visual hierarchy whenever a palette rotates hue. **OKLCH** (CSS Color 4) separates true human-perceived lightness (`L`), chroma (`C`), and hue (`H`) in Oklab space so every hue sits on one flat brightness rail.

### Engineering Mechanics

1. Express palette tokens natively in CSS Color 4 `oklch(L C H)`—e.g. locking semantic badges to `oklch(0.72 0.13 var(--hue))` so red, amber, green, cyan, blue, and violet hold identical perceived luminance.
2. Keep chroma `C` calibrated (`0.08–0.14` for UI accents) so all 360° hue angles stay safely inside sRGB/P3 gamuts without harsh channel clipping.
3. Derive hover, active, and muted surface states cleanly via CSS relative color syntax `oklch(from var(--accent) calc(l + 0.06) c h)`—one formula works identically across every theme hue.
4. Pair foreground/background tokens by perceptual lightness delta (`ΔL >= 0.42`) to keep WCAG AA/AAA readability predictable across dynamic user themes.

## Symptom Triggers & Multilingual Aliases

- **EN**: oklch css, oklch vs hsl, perceptual lightness palette, hsl yellow too bright blue too dark, css color 4, tailwind v4 oklch
- **ZH**: OKLCH 配色、感知均匀色域、HSL 明度不均、黄色太亮蓝色太暗、等明度色板、Tailwind v4 OKLCH
