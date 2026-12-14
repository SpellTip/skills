# Neo-Brutalism (新粗野主义) — Reference Specification

- **Canonical Slug**: `neo-brutalism`
- **Spell No.**: `#801`
- **Chapter**: CH. V · Visual Styles (视觉风格)
- **Aliases**: 新粗野主义 · ネオブルータリズム
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/neo-brutalism
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/neo-brutalism
- **Live Markdown API**: https://spelltip.com/api/spells/neo-brutalism.md

## Core Insight

Tired of soft gray SaaS cards that all look identical? Tell AI to use Neo-Brutalism.

> 中文要点：受够了千篇一律的灰白圆角卡片？Gumroad 和 Figma 那种硬核撞色按压感，叫 Neo-Brutalism。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Make this card bold and playful with thick black borders, bright yellow accents, and crisp hard shadows instead of generic soft UI.
> 把这张卡片做得更有冲击力，用粗黑边框、亮黄撞色和硬阴影，别像普通灰白模板。

### Canonical Prompt Spec (After)

```text
Restyle this interface in authentic Neo-Brutalism: place cards on a warm off-white canvas (#F6F0DC), use 2.5px solid #111111 borders with sharp 2px corners, replace blurred shadows with zero-blur hard offset shadows (6px 6px 0 #111111 on cards, 4px 4px 0 #111111 on buttons), apply high-contrast black typography with bold saturated accent blocks (#FFE600 / #5CE6A0 / #FF785A), and animate active buttons with translate(4px, 4px) collapsing the shadow to 0.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Press the action button and cycle high-chroma palettes on the card specimen.
- **CAST: OFF (Default Failure)**: Flat monochrome wireframe borders with zero offset shadow and no physical press travel.
- **CAST: ON (With Neo-Brutalism)**: Crisp 2px–3px ink borders, solid zero-blur offset block shadows, bold chroma fills, and mechanical translate(4px, 4px) press travel.

## Engineering Notes

Default AI templates hide behind whisper-thin gray borders and blurry drop shadows that blend into visual wallpaper. **Neo-Brutalism** (Neubrutalism) strips away soft gradients and replaces them with crisp ink outlines, zero-blur block shadows, fearless high-chroma fills, and physical button press travel.

### Style Rules

1. **Thick Solid Ink Borders**: frame every container, badge, and button with `2px–3px solid #111111` and near-sharp corners (`0–4px` radius) so silhouettes read instantaneously.
2. **Zero-Blur Hard Offset Shadows**: replace fuzzy `box-shadow` blur with solid block offsets (`4px 4px 0 #111111` on buttons, `6px 6px 0 #111111` on cards).
3. **Tactile Mechanical Press**: on `:active` (or press), translate buttons directly into their shadow (`transform: translate(4px, 4px); box-shadow: 0 0 0 #111111`) so clicking feels like depressing a real print block.
4. **High-Contrast Color Discipline**: anchor on a warm off-white or cream canvas (`#F6F0DC`), keep body copy pure black (`#111111`), and limit saturated accents (acid yellow, mint, coral) to headers, tags, and primary CTAs.

## Symptom Triggers & Multilingual Aliases

- **EN**: neo brutalism, neubrutalism, gumroad style, thick black borders, hard offset shadow, bold colorful ui, stop looking like generic tailwind
- **ZH**: 新粗野主义、新野兽派、粗黑边框、硬阴影、撞色风格、Gumroad 风格、卡片太普通
