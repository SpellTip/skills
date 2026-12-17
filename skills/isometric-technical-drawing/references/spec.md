# Isometric Technical Drawing (等轴测技术制图) — Reference Specification

- **Canonical Slug**: `isometric-technical-drawing`
- **Spell No.**: `#240`
- **Chapter**: CH. I · Visual Craft (视觉工艺)
- **Aliases**: 等轴测技术制图 · 等角投影テクニカル図面
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/isometric-technical-drawing
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/isometric-technical-drawing
- **Live Markdown API**: https://spelltip.com/api/spells/isometric-technical-drawing.md

## Core Insight

Skip WebGL bloat—project 3D schematics into plain SVG along 30° equal-scale axes with ISO line weights, hidden edges, and live data reactivity.

> 中文要点：无需 Three.js，仅靠 30° 等比例投影、ISO 三级线宽与隐藏虚线，用纯 SVG 画出可随实时数据伸缩和流动的精密工程图。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Draw a crisp 3D technical architecture diagram in plain SVG (no Three.js) like a hardware blueprint, with clean engineering line weights and live animated data bars.
> 用纯 SVG（不要引入 Three.js）帮我画一张像硬件蓝图或 Vercel 架构图那样有立体感的工程技术图，要求线条有粗细主次，还能随实时数据伸缩和流动。

### Canonical Prompt Spec (After)

```text
Render this architecture/hardware schematic as a plain-SVG Isometric Technical Drawing (zero Three.js/Canvas): project world coordinates via true 30° axonometric math sx = cx + (x - y) * cos(30deg), sy = cy + (x + y) * sin(30deg) - z with 1:1:1 equal axis scaling and zero perspective distortion; render cylinders with true isometric ellipse ratio ry/rx = 1/sqrt(3) (~0.577); sort parts back-to-front by Painter's Algorithm (x + y + z); enforce 3-tier ISO 128 line weights (1.75px outer silhouette, 1px interior Y-creases, 0.85px dashed hidden back edges) with directional 3-tone shading and axis-aligned dimension calipers; and expose semantic <g data-part> layers so heights, exploded Z-offsets, and SVG conduit flow pulses react smoothly to live data.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Drag across the stage to orbit yaw and pitch (or pick ISO 30° / TOP / REAR), then click, scrub the slider, or press Space to explode the 14-part camera assembly.
- **CAST: OFF (Default Failure)**: A flat 2D front elevation with uniform 1px strokes, zero spatial depth, no shading or hatching, and no hidden construction edges.
- **CAST: ON (With Isometric Technical Drawing)**: True 30° plain-SVG orthographic CAD projection of a 14-part industrial rangefinder camera with 3-tier ISO line weights, analytical cylinder ellipses, dashed X-Ray edges, 360° orbit, and coaxial exploded teardown.

## Engineering Notes

Ask for a 3D architecture or hardware diagram on the web and you usually get one of two extremes: a flat 2D box-and-arrow chart with zero spatial hierarchy, or a heavy WebGL/Three.js scene that bloats bundles and breaks crisp text legibility. **Isometric Technical Drawing** renders precision 3D schematics as **plain SVG**—combining true 30° axonometric projection with ISO drafting line hierarchy so every polygon stays razor-sharp, inspectable in the DOM, and directly bound to live data or animations.

### Engineering Mechanics

1. **Project 3D Coordinates Along Exact 30° Equal-Scale Axes**: transform `(x, y, z)` via `sx = cx + (x - y) * cos(30°)` and `sy = cy + (x + y) * sin(30°) - z` (derived from `yaw = 45°`, `pitch = atan(1 / √2) ≈ 35.264°`). All three axes preserve `1:1:1` equal scale with zero vanishing-point distortion, so parallel conduits stay parallel everywhere.
2. **Render True Isometric Cylinders & Depth Order**: draw horizontal circles as SVG `<ellipse>` elements with exact ratio `ry / rx = 1 / √3 ≈ 0.577` (never squashed arbitrary ovals), and sort modules back-to-front via Painter's Algorithm (`depth = x + y + z`) inside semantic `<g data-part>` groups.
3. **Enforce 3-Tier ISO 128 Line-Weight Hierarchy**: stroke outer 6-vertex prism silhouettes thick (`1.6–1.8px`), visible interior Y-creases medium (`0.95–1.0px`), and concealed rear construction edges thin and dashed (`0.85px`, `3 3`), paired with directional 3-tone surface shading (bright top, mid left, hatched dark right) and axis-aligned dimension calipers.
4. **Bind Live Telemetry & Animation Directly to Plain SVG**: because every prism face, cylinder piston, exploded Z-offset, and 3D conduit pulse is pure SVG DOM geometry, live metrics can extrude columns, accelerate flow beads, and separate stacked wafers cleanly at 60fps with zero WebGL dependencies.

## Symptom Triggers & Multilingual Aliases

- **EN**: isometric technical drawing, isometric projection svg, axonometric diagram, plain svg 3d schematic, iso 128 line weights, exploded isometric view, data reactive svg blueprint, technical illustration without threejs
- **ZH**: 等轴测技术制图、等轴测投影、纯 SVG 3D 架构图、工程蓝图 SVG、爆炸视图、数据驱动 SVG 动画、不要用 Three.js 画立体图、ISO 线宽层级
