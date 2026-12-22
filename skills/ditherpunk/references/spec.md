# Ditherpunk (1-Bit 抖动美学) — Reference Specification

- **Canonical Slug**: `ditherpunk`
- **Spell No.**: `#806`
- **Chapter**: CH. V · Visual Styles (视觉风格)
- **Aliases**: 1-Bit 抖动美学 · 1-Bit ディザー美学
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/ditherpunk
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/ditherpunk
- **Live Markdown API**: https://spelltip.com/api/spells/ditherpunk.md

## Core Insight

Zero blur, pure 1-bit ink — lock 2–3 colors, 0px hairlines, subtle Bayer dither shadows, and crisp 12px bitmap pixel UI typography.

> 中文要点：克制纯粹的 1-Bit 纸墨美学：锁定 2–3 色、0px 1px 框线、点阵投影、4px 拜耳纹样与 12px 像素字体。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Redesign this generic rounded dark SaaS card into a serene, high-craft 1-bit Ditherpunk UI with 2–3 ink tokens, 0px corners, 1px hairlines, a subtle checkerboard dither drop shadow, editorial serif + 12px bitmap pixel controls, and a clean Bayer-dithered 3D sphere.
> 把这张普通圆角暗黑 SaaS 卡片重做成克制高级的 1-Bit Ditherpunk 界面：锁定 2–3 色纸墨色板、0px 零圆角、1px 发丝框线、偏移点阵阴影、衬线大标题配 12px 像素字 UI 与纯净底色上的 4×4 Bayer 光影球体。

### Canonical Prompt Spec (After)

```text
Style this interface in serene, high-craft 1-Bit Ditherpunk aesthetic (inspired by Obsidian manuscripts, 1984 Macintosh print UI, and Panic Playdate): lock a disciplined 2-to-3 color palette—Obsidian (#141413 surface, #E6E2D3 bone ink, #D4A359 amber), Mac 1984 (#F6F3EB paper, #161513 ink, #C23B26 vermilion), or Playdate (#B5B3AC reflective LCD, #181715 charcoal ink, #F5C419 chassis)—with zero smooth gradients and zero blurred box-shadows; enforce border-radius: 0px globally with crisp 1px hairline borders, ample breathing room, and a restrained 5px offset checkerboard dither drop shadow; use subtle 4px ordered dot-matrix fills for backgrounds and button hover states with instant 1-bit polarity inversion on active press; and pair expressive editorial serif display headlines (Instrument Serif) with integer-scaled 12px bitmap pixel UI typography (Fusion Pixel 12px, font-weight: 400, -webkit-font-smoothing: none) alongside clean 4x4 Bayer-dithered 1-bit artwork.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Press Space or tap Obsidian / Mac 1984 / Playdate to switch palettes, hover the Bayer sphere to steer light, and click Print Specimen.
- **CAST: OFF (Default Failure)**: A forgettable dark SaaS card relies on soft rounded gray boxes, purple-cyan glow, and a blurry gradient circle.
- **CAST: ON (With Ditherpunk)**: Generous whitespace, 0px 1px hairlines, restrained 5px checkerboard dither shadow, editorial serif paired with crisp 12px bitmap pixel UI controls, and a clean sculpted 4×4 Bayer 3D sphere.

## Engineering Notes

Whereas `Bayer Dithering` explains how a single image quantizes continuous gray tones into a 4×4 threshold matrix, **Ditherpunk** elevates that 1-bit hardware discipline into a serene, unmistakable UI design system—blending Obsidian archival manuscripts, 1984 Macintosh print craft, and Panic's Playdate LCD into a disciplined antidote to generic rounded-gradient SaaS cards.

### Four Pillars of Ditherpunk UI

1. **Strict 2–3 Color Ink Palette**: lock every screen to one ground, one primary ink, and at most one disciplined accent (Obsidian `#141413` / `#E6E2D3` / `#D4A359`, Mac 1984 `#F6F3EB` / `#161513` / `#C23B26`, or Playdate `#B5B3AC` / `#181715` / `#F5C419`). Ban smooth gradients and blurred shadows completely.
2. **0px Geometry, 1px Hairlines & Restrained Dither Shadows**: enforce `border-radius: 0px` globally with generous breathing room, crisp `1px` structural borders, and a subtle `5px` offset checkerboard dither drop shadow (`image-rendering: pixelated`) instead of muddy blur.
3. **Editorial Serif + Crisp 12px Bitmap Pixel UI**: pair an expressive display serif (`Instrument Serif`) with integer-scaled `12px` bitmap pixel typography (`Fusion Pixel 12px`, `font-weight: 400`, `-webkit-font-smoothing: none`) for tags, buttons, and numeric readouts so editorial elegance meets 1-bit hardware precision.
4. **Disciplined 4px Dot-Matrix & Sculpted Bayer Artwork**: reserve 4px ordered dot-matrix fills for subtle framing and hover feedback (with instant 1-bit polarity inversion on press), and let a clean, noise-free 4×4 Bayer-dithered 3D sculpture anchor the composition.

## Symptom Triggers & Multilingual Aliases

- **EN**: ditherpunk, 1-bit ui aesthetic, 1-bit design system, bayer dot matrix ui, hypercard aesthetic, macintosh 1984 ui, playdate 1-bit style, obsidian manuscript style, anti-ai-slop monochrome ui
- **ZH**: 1-Bit 抖动美学、Ditherpunk、黑曜石手稿风、1-Bit 界面设计、点阵美学 UI、HyperCard 风格、Playdate 风格、反 AI 味设计系统、零圆角点阵风格
