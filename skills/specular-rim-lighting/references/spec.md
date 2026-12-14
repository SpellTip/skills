# Specular Rim Lighting (倒角高光) — Reference Specification

- **Canonical Slug**: `specular-rim-lighting`
- **Spell No.**: `#201`
- **Chapter**: CH. I · Visual Craft (视觉工艺)
- **Aliases**: 倒角高光 · リムライト
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/specular-rim-lighting
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/specular-rim-lighting
- **Live Markdown API**: https://spelltip.com/api/spells/specular-rim-lighting.md

## Core Insight

Flat white borders look like masking tape? Real glass and metal catch light along one edge—Specular Rim Lighting.

> 中文要点：别再给暗色卡片画死白边框了——真正的高级金属与玻璃质感，叫 Specular Rim Lighting。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Make the metallic border around this badge catch the light like a real chamfered edge.
> 让这个金属徽章的边缘像真实倒角一样有立体反光效果。

### Canonical Prompt Spec (After)

```text
Apply Specular Rim Lighting to the badge bezel: replace the uniform white stroke with a directional 1px masked conic-gradient border driven by --light-angle, concentrating peak highlight (rgba(255,255,255,0.88)) within a 45deg specular lobe via smooth falloff, while holding the shaded perimeter at rgba(255,255,255,0.10) so the dark contour remains readable.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Orbit a point light from the top-left to the top-right of the metal badge.
- **CAST: OFF (Default Failure)**: The entire perimeter stroke glows with identical white brightness; light direction is unreadable.
- **CAST: ON (With Specular Rim Lighting)**: Specular reflection follows bevel normals so a tight bright arc sweeps across the matching rim while the dark side stays subtly outlined.

## Engineering Notes

A uniform 1px white border around a metal badge or dark card reads like masking tape because real polished bevels only flash bright where the surface normal bisects the light and viewer vectors. **Specular Rim Lighting** makes an edge respond dynamically to light direction while keeping the shaded perimeter subtly legible.

### Engineering Mechanics

1. Model the chamfer perimeter with outward-tilted **bevel normals** `N(θ)` and evaluate Blinn-Phong specular intensity `pow(max(dot(N, H), 0.0), shininess)` with `shininess ∈ [24, 64]`.
2. In CSS, simulate directional rim specular using a `conic-gradient` or `radial-gradient` border mask (`padding: 1px; mask-composite: exclude`) whose bright lobe tracks the light angle `--light-angle`.
3. Keep the unlit shadow side at low ambient reflectance (`rgba(255,255,255,0.08–0.14)`) so the silhouette never disappears into dark canvas backgrounds.
4. Restrict peak specular intensity (`0.75–0.95` alpha) to a tight `35°–60°` arc and soften its shoulders with smooth falloff to avoid hard stop seams.

## Symptom Triggers & Multilingual Aliases

- **EN**: metallic bevel highlight, directional border glow, white tape border, chamfer reflection, rim light css, specular edge
- **ZH**: 倒角高光、金属描边像白胶带、倒角高光不会走、边缘反光、高光描边、金属光泽边框
