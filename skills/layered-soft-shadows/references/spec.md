# Layered Soft Shadows (多层柔和阴影) — Reference Specification

- **Canonical Slug**: `layered-soft-shadows`
- **Spell No.**: `#205`
- **Chapter**: CH. I · Visual Craft (视觉工艺)
- **Aliases**: 多层柔和阴影 · レイヤード・ソフトシャドウ
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/layered-soft-shadows
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/layered-soft-shadows
- **Live Markdown API**: https://spelltip.com/api/spells/layered-soft-shadows.md

## Core Insight

Stack a tight contact umbra with geometrically expanding tinted penumbra layers so floating cards feel truly elevated instead of stuck on black paper.

> 中文要点：叠加紧实近边本影与按 2ⁿ 等比扩散的同色系半影，彻底告别单层纯黑贴纸式生硬阴影。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Give this floating card a clean, realistic multi-layered CSS drop shadow instead of a harsh muddy black box-shadow.
> 给这张悬浮卡片换一个自然通透的多层柔和 CSS 投影，别像一张死黑贴纸贴在卡片底下。

### Canonical Prompt Spec (After)

```text
Replace single-layer box-shadow with Layered Soft Shadows: stack 5 geometrically expanding layers combining a tight 1–2px contact umbra (0px spread) with progressively wider, low-alpha penumbra layers carrying negative spread (-0.5px to -7px) and tinted to the underlying surface hue (e.g. rgba(52,38,22,a) on warm parchment rather than neutral rgba(0,0,0,a)), scaled smoothly by elevation height z.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Sweep the studio lamp across the alabaster drafting board and click or press Space to lift the specimen card from Low (7px) through High (34px).
- **CAST: OFF (Default Failure)**: A single neutral rgba(0,0,0,0.34) box-shadow stamps one harsh charcoal silhouette underneath—looking glued-on at Low and detached like a muddy gray slab at High.
- **CAST: ON (With Layered Soft Shadows)**: Five 2ⁿ-scaled warm umber layers pair a crisp 1–2px contact umbra with negative-spread feathered penumbra halos, yielding an exponential falloff profile across all elevations.

## Engineering Notes

A single CSS `box-shadow` forces an impossible trade-off: a tight blur looks like a hard black cutout glued underneath the card, while a wide blur washes away edge grounding into dirty gray fog. **Layered Soft Shadows** approximate real area-light optics by stacking 4–5 progressive shadows whose offset, blur, negative spread, and tinted opacity scale smoothly together.

### Engineering Mechanics

1. **Stack 4–5 Concentric Layers in Geometric Steps (`~2ⁿ`)**: double Y-offset and blur across layers (e.g., `1px → 3px → 7px → 14px → 25px`) so density tapers smoothly along an exponential optical falloff curve rather than a sharp cliff.
2. **Pin the Silhouette with a Tight Contact Umbra**: keep Layer 1 tightly hugged at `1–2px` offset/blur with `0px` spread to anchor the card perimeter, while pairing outer penumbra layers with low opacity (`0.05–0.08`) and subtle **negative spread** (`-1px` to `-7px`) to prevent muddy side bleed.
3. **Tint Shadow Hue to Match the Surface Ground**: replace neutral `rgba(0, 0, 0, ...)` with a deep, desaturated tint of the underlying canvas (e.g., warm umber `rgba(52, 38, 22, ...)` on alabaster parchment or cool slate-navy on ice blue) so shadows look luminous rather than dusty gray.
4. **Scale Every Layer Proportionally with Elevation `z`**: derive all layer offsets, blurs, and spreads from one elevation variable so hover lifts feel physically continuous rather than snapping.

## Symptom Triggers & Multilingual Aliases

- **EN**: layered soft shadows, smooth css box-shadow, multi layer css shadow, josh comeau shadows, realistic card shadow css, umbra penumbra css shadow
- **ZH**: 多层柔和阴影、柔和 CSS 阴影、多层 box-shadow、自然弥散阴影、卡片阴影太生硬、本影半影投影
