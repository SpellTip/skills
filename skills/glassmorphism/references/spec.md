# Glassmorphism (毛玻璃拟态) — Reference Specification

- **Canonical Slug**: `glassmorphism`
- **Spell No.**: `#007`
- **Chapter**: CH. V · Visual Styles (视觉风格)
- **Aliases**: 毛玻璃拟态 · グラスモーフィズム
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/glassmorphism
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/glassmorphism
- **Live Markdown API**: https://spelltip.com/api/spells/glassmorphism.md

## Core Insight

Why AI’s “frosted glass” always looks muddy gray—real Apple glass takes 4 coupled rules called Glassmorphism.

> 中文要点：为什么 AI 写的毛玻璃总像发灰塑料？真正通透的苹果玻璃质感，靠的是 Glassmorphism 四件套。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Make this card look like Apple frosted glass with transparency and blur.
> 把这张卡片做成类似苹果磨砂玻璃的半透明模糊效果。

### Canonical Prompt Spec (After)

```text
Style the floating surface with Glassmorphism: apply backdrop-filter: blur(18px) saturate(165%), a directional translucent fill linear-gradient(135deg, rgba(255,255,255,0.18), rgba(255,255,255,0.06)), a 1px luminous border rgba(255,255,255,0.32), an inset 0 1px 0 specular top highlight, and vibrant low-frequency blurred backdrop orbs so refraction stays legible.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Drag the floating card over glowing background orbs and cycle lighting presets.
- **CAST: OFF (Default Failure)**: An opaque solid card blocks the background rings completely with zero translucency or depth.
- **CAST: ON (With Glassmorphism)**: backdrop-filter: blur(18px) saturate(165%) refracts shifting light orbs through a directional translucent fill with a crisp 1px specular rim.

## Engineering Notes

Flat opaque cards sever floating controls from the canvas beneath them. **Glassmorphism** preserves spatial continuity by letting blurred light and motion bleed through a translucent panel while keeping foreground typography sharp.

True glassmorphism depends on **four coupled CSS properties** — removing any one collapses the optical illusion into muddy gray transparency:

### Optical Formula

1. **Backdrop Refraction**: `backdrop-filter: blur(18px) saturate(160%)` diffuses underlying hues without turning them gray.
2. **Low-Opacity Directional Fill**: a subtle top-left-to-bottom-right white gradient (`rgba(255,255,255,0.18)` -> `0.06`) mimics ambient glass scatter.
3. **1px Specular Rim**: a translucent `1px solid rgba(255,255,255,0.32)` border plus `inset 0 1px 0 rgba(255,255,255,0.45)` catches overhead light.
4. **High-Contrast Backdrop**: blurred glass needs vibrant shapes or gradients behind it — over a flat solid background, blur is invisible.

## Symptom Triggers & Multilingual Aliases

- **EN**: frosted glass, translucent card, backdrop blur, apple vision ui, floating depth, optical polish, specular border, make cards look modern and layered
- **ZH**: 毛玻璃、毛玻璃效果 CSS、毛玻璃拟态、毛玻璃质感、磨砂玻璃、半透明卡片、背景模糊、高光边框、悬浮卡片层级、浮层挡死背景、想做磨砂玻璃
