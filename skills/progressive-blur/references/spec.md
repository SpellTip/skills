# Progressive Blur (渐进式模糊) — Reference Specification

- **Canonical Slug**: `progressive-blur`
- **Spell No.**: `#207`
- **Chapter**: CH. I · Visual Craft (视觉工艺)
- **Aliases**: 渐进式模糊 · プログレッシブブラー
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/progressive-blur
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/progressive-blur
- **Live Markdown API**: https://spelltip.com/api/spells/progressive-blur.md

## Core Insight

Ramp backdrop blur radius smoothly from 0px into full defocus so scroll headers dissolve without a razor seam.

> 中文要点：在过渡带内令模糊半径由零渐增，彻底消除固定顶栏下方一刀切的生硬分界线。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Make the sticky header blur fade out smoothly into the scrolling content instead of ending in a hard horizontal line.
> 让顶部栏的毛玻璃虚化自然过渡到页面内容里，别像刀切一样留下一条生硬的横边。

### Canonical Prompt Spec (After)

```text
Build an 84px Progressive Blur scroll header: stack 6 pointer-events-none absolute backdrop-filter layers with geometrically stepped radii (1px, 2px, 4px, 8px, 14px, 22px), mask each layer with staggered linear-gradient mask-image bands from opaque at the edge to transparent toward the content so blur intensity ramps continuously with zero hard seam, and top with a subtle matching color scrim for nav legibility.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Scroll the tick-mark ruler and editorial feed upward beneath the sticky top header.
- **CAST: OFF (Default Failure)**: One flat backdrop-filter: blur(16px) bar slices across the feed with a razor-sharp horizontal edge.
- **CAST: ON (With Progressive Blur)**: Six staggered masked blur layers ramp smoothly from 0px to 22px across the 84px band so ticks melt continuously out of focus.

## Engineering Notes

A standard `backdrop-filter: blur(16px)` header terminates on a razor-sharp horizontal pixel edge — scrolling headlines and thumbnails snap instantaneously from crisp to heavily smeared as they cross that seam. **Progressive Blur** ramps blur intensity smoothly across a feathered band so content melts organically out of focus like optical depth of field.

### Engineering Mechanics

1. Stack **5–6 overlapping `backdrop-filter` layers** inside a `pointer-events: none` top feather container with geometrically stepped blur radii (`1px, 2px, 4px, 8px, 14px, 22px`).
2. Gate each layer with an offset `mask-image: linear-gradient(...)` band spanning `64px–88px` so adjacent zones overlap continuously with zero banding seams.
3. Add a light matching gradient scrim (`rgba(bg, 0.82) -> 0`) above the blur stack when floating navigation text sits on top, preserving contrast over bright highlights.
4. Keep layer count capped at `<= 6` and avoid animating `backdrop-filter` radius directly on scroll so mobile GPUs hold steady 60–120fps.

## Symptom Triggers & Multilingual Aliases

- **EN**: progressive blur, variable blur, feathered backdrop blur, hard blur seam, ios scroll header blur, gradient blur css, mask-image backdrop-filter, smooth header fade
- **ZH**: 渐进式模糊、渐变模糊、虚化边界像切了一刀、顶栏过渡虚化、边缘羽化模糊、iOS 顶部模糊、模糊硬边
