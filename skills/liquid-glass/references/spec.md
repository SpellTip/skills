# Liquid Glass (液态玻璃) — Reference Specification

- **Canonical Slug**: `liquid-glass`
- **Spell No.**: `#805`
- **Chapter**: CH. V · Visual Styles (视觉风格)
- **Aliases**: 液态玻璃 · リキッドグラス
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/liquid-glass
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/liquid-glass
- **Live Markdown API**: https://spelltip.com/api/spells/liquid-glass.md

## Core Insight

Go beyond flat frosted blur with convex optical refraction, specular Fresnel rim catchlights, and floating pill geometry.

> 中文要点：超越普通平面毛玻璃，叠加边缘光学折射变形、随视角游走的菲涅尔高光棱与悬浮胶囊厚度感。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Upgrade this flat frosted card into Apple iOS 26 style Liquid Glass with optical refraction and luminous curved specular edges.
> 把这个普通的平面磨砂毛玻璃卡片升级成苹果 iOS 26 那种带光学折射、边缘高光厚度和通透感的液态玻璃悬浮胶囊。

### Canonical Prompt Spec (After)

```text
Style this floating control pill as Liquid Glass (iOS 26 / visionOS aesthetic): apply backdrop-filter: blur(12px) saturate(185%) contrast(1.06) over a clear low-alpha surface (rgba(255,255,255,0.12)), add perimeter optical refraction via an SVG feDisplacementMap filter (or WebGL refraction), layer multi-stop inset specular Fresnel rim highlights (inset 0 1px 1.5px rgba(255,255,255,0.65), inset 0 -1px 2px rgba(255,255,255,0.18)) that shift angle with pointer movement, and reserve the material strictly for floating top-layer chrome.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Drag the floating control pill over vibrant striped geometry and cycle ambient light palettes.
- **CAST: OFF (Default Failure)**: A flat translucent card smears the backdrop uniformly into milky haze with static borders and zero lens depth.
- **CAST: ON (With Liquid Glass)**: High-clarity optical lensing bends shapes along the rim while dynamic Fresnel specular catchlights track movement.

## Engineering Notes

Standard Glassmorphism stops at uniform `backdrop-filter: blur()`, which flattens the surface into milky translucent plastic. **Liquid Glass** (pioneered in Apple's iOS 26 / visionOS material system) models real curved optical glass: high-clarity central lensing with gentle edge refraction, dynamic specular Fresnel rims that shift with pointer position, and a crisp internal highlight + shadow sandwich.

### Engineering Mechanics

1. Keep the center **optically clear and vivid** (`blur(8px–14px) saturate(185%) contrast(1.06)`) rather than over-blurring into opaque fog, letting high-chroma background colors bend through the capsule.
2. Add subtle **refractive edge bending** via an inline SVG `<feDisplacementMap>` (or WebGL Snell's-law refraction shader) concentrated around the perimeter bevel so shapes visibly curve along the rim.
3. Render a **dynamic specular Fresnel rim** using layered inset shadows (`inset 0 1px 1px rgba(255,255,255,0.65)`, `inset 0 -1px 2px rgba(255,255,255,0.18)`) plus a directional conical/linear rim highlight that tracks motion.
4. Reserve Liquid Glass strictly for **floating navigation chrome** (tab pills, control docks, toolbars) — never cover dense reading tables or long body copy in refractive glass.

## What is CSS Liquid Glass browser support in 2026 (and how do you ship a safe fallback)?

Standard frosted glass (`backdrop-filter: blur() saturate()`) works across Chrome, Edge, Safari, and Firefox. However, **SVG edge refraction via `backdrop-filter: url(#feDisplacementMap)` is Chromium-only today**—Safari (including 27.3) and Firefox ignore SVG filter URLs inside `backdrop-filter`. Always ship standard `backdrop-filter` + Fresnel inset highlights as the universal baseline, and layer SVG refraction progressively.

| Capability | Chrome / Edge (2026) | Safari / WebKit (incl. 27.3) | Firefox (2026) |
| --- | --- | --- | --- |
| **Frosted base (`backdrop-filter: blur() saturate()`)** | Supported | Supported (keep `-webkit-backdrop-filter`) | Supported |
| **Edge refraction (`backdrop-filter: url(#feDisplacementMap)`)** | Supported | Ignored — falls back to frosted base | Ignored — falls back to frosted base |
| **Squircle pill geometry (`corner-shape: squircle`)** | Chrome/Edge 139+ | Safari 27.3+ (GA, 2026-12) | Falls back to `border-radius` / SVG mask |

```css
.liquid-glass-pill {
  background: rgba(255, 255, 255, 0.12);
  -webkit-backdrop-filter: blur(12px) saturate(185%) contrast(1.06);
  backdrop-filter: blur(12px) saturate(185%) contrast(1.06);
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.65), inset 0 -1px 2px rgba(255, 255, 255, 0.18);
}

@supports (backdrop-filter: url(#liquid-glass-refract)) {
  .liquid-glass-pill {
    backdrop-filter: url(#liquid-glass-refract) blur(12px) saturate(185%);
  }
}

@media (prefers-reduced-transparency: reduce) {
  .liquid-glass-pill {
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    background: rgba(20, 20, 19, 0.92);
  }
}
```

## Liquid Glass performance guardrails (blur radius, element area, and animation)

- **Keep blur radius modest (`8px–14px`)**: never exceed `24px` on mobile—blur sampling scales quadratically with radius.
- **Restrict element area**: use Liquid Glass strictly on small floating pills, toolbars, and docks—never full-viewport backdrops or scrolling lists.
- **Never animate `backdrop-filter: blur()` directly**: animating blur forces per-frame backdrop re-rasterization and tanks frame pacing; animate `transform` and `opacity` instead.
- **Honor `prefers-reduced-transparency: reduce`**: swap to a clean opaque surface for legibility and battery savings.

## Symptom Triggers & Multilingual Aliases

- **EN**: liquid glass, apple liquid glass css, ios 26 glass ui, visionos glass material, refractive glass css, fresnel specular glass, feDisplacementMap glass, glassmorphism vs liquid glass
- **ZH**: 液态玻璃、Apple 液态玻璃、苹果液态玻璃效果、液态玻璃效果 skill、iOS 26 玻璃效果、visionOS 玻璃材质、光学折射玻璃、菲涅尔高光毛玻璃、毛玻璃升级版
