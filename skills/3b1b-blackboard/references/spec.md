# 3B1B Blackboard (黑板数学推演风) — Reference Specification

- **Canonical Slug**: `3b1b-blackboard`
- **Spell No.**: `#904`
- **Chapter**: CH. VI · Video & Motion (视频动效)
- **Aliases**: 黑板数学推演风 · 3B1B 黒板数理演出
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/3b1b-blackboard
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/3b1b-blackboard
- **Live Markdown API**: https://spelltip.com/api/spells/3b1b-blackboard.md

## Core Insight

Teaching math or algorithms with static diagrams? Draw vector strokes progressively on a matte blackboard with color-coded symbol-to-geometry mapping.

> 中文要点：讲算法和原理只能贴静态截图？3Blue1Brown 那种丝滑路径书写与几何形变推演，叫 3B1B Blackboard。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Animate a 3Blue1Brown / Manim style math explainer in Remotion on a dark blackboard where shapes draw themselves and equation symbols match the geometry colors.
> 用 Remotion 做一个像 3Blue1Brown（Manim）那样在黑板上一步步画出坐标系、几何图形和公式联动的科普动画。

### Canonical Prompt Spec (After)

```text
Direct this Remotion technical explainer in 3Blue1Brown (Manim) Blackboard style: use a deep matte obsidian canvas (#0B0E14) with fine low-opacity coordinate gridlines (rgba(88,196,221,0.14)); reveal axes, geometric curves, and diagrams by progressively drawing their SVG strokes (stroke-dashoffset from pathLength to 0 with smooth inOutCubic easing) instead of fading shapes in; map every mathematical symbol and its corresponding geometric element to the exact same semantic accent color (Manim Blue #58C4DD, Amber #F4D03F, Emerald #83C167, Coral #FC6255); and stage concepts sequentially so each visual morph finishes before the next annotation arrives.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Replay the 150-frame derivation or switch between SINE WAVE projection and MATRIX TRANSFORM modes.
- **CAST: OFF (Default Failure)**: Axes, curves, and monochrome equations appear all at once in a flat static dump with no visual correspondence.
- **CAST: ON (With 3B1B Blackboard)**: Progressive stroke-dashoffset drawing links a rotating unit circle directly to a live sine trace with color-coded equation highlights.

## Engineering Notes

Pasting finished charts and equations onto a slide forces viewers to decode everything at once. **3B1B Blackboard** (inspired by Grant Sanderson's 3Blue1Brown / Manim visual language) builds intuition progressively: every axis, curve, and symbol arrives in causal order on a quiet matte blackboard.

### Motion Grammar Rules

1. **Matte Blackboard & Whisper Grid**: anchor the composition on deep `#0B0E14` with ultra-low-opacity cyan gridlines (`rgba(88,196,221,0.14)`) so foreground geometry glows cleanly.
2. **Progressive Stroke Writing**: animate SVG axes and curves via `stroke-dashoffset` (`pathLength -> 0`) with smooth S-curve easing (`inOutCubic`), making lines draw themselves instead of fading in.
3. **Semantic Color-Coded Mapping**: bind every mathematical variable in the equation (`y`, `θ`) to the exact same Manim accent hue (`#F4D03F`, `#58C4DD`) as the geometric length or angle it represents.
4. **Causal Staging**: complete each draw or projection step before introducing the next label so the viewer's eye tracks cause and effect effortlessly.

## Symptom Triggers & Multilingual Aliases

- **EN**: 3blue1brown style, manim style remotion, blackboard math animation, algorithm explainer video, stroke dashoffset draw, color coded equation, unit circle sine wave
- **ZH**: 3Blue1Brown风格、Manim风格、数学动画、算法讲解、原理可视化、黑板推演、路径书写动画
