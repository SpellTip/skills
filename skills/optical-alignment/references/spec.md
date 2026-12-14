# Optical Alignment (视觉居中) — Reference Specification

- **Canonical Slug**: `optical-alignment`
- **Spell No.**: `#216`
- **Chapter**: CH. I · Visual Craft (视觉工艺)
- **Aliases**: 视觉居中 · 視覚補正
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/optical-alignment
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/optical-alignment
- **Live Markdown API**: https://spelltip.com/api/spells/optical-alignment.md

## Core Insight

Play icon ▶ mathematically centered yet still looks off? Ask AI for Optical Alignment.

> 中文要点：播放键 ▶ 明明数学居中了，看着还是偏左？别怪眼睛，告诉 AI 做 Optical Alignment。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Fix the play icon inside this circular button because it looks shifted to the left.
> 把圆形按钮里的播放三角形调居中，现在看着总是往左偏。

### Canonical Prompt Spec (After)

```text
Apply Optical Alignment to asymmetric icons inside centered containers: nudge right-pointing play triangles by +6% to +8% toward the apex (and -6% for left arrows, -4% Y for 5-point stars) inside the SVG viewBox so the visual center of mass aligns with the container crosshair, keeping Play/Pause toggles visually concentric with zero lateral wobble.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Toggle between Play and Pause inside the same crosshair-marked circular button.
- **CAST: OFF (Default Failure)**: Both bounding boxes sit centered, leaving the right-pointing triangle ink mass noticeably left of the crosshair.
- **CAST: ON (With Optical Alignment)**: Compensating only the triangle slightly rightward lands its ink centroid on the crosshair so toggling Play and Pause feels concentric.

## Engineering Notes

Centering a right-pointing play triangle strictly inside its rectangular bounding box leaves two-thirds of its ink mass on the left half and a thin point on the right — so human vision reads the button as noticeably off-center to the left. **Optical Alignment** shifts asymmetric shapes until their visual center of mass balances over the geometric center.

### Engineering Mechanics

1. Nudge directional triangles (e.g. a play icon ▶ inside a circle or square) **`+6%–8%` of container diameter** toward their pointed apex (and `-6%` for ◀, `Y -4%` for ★) so the filled ink centroid lands directly on the container's crosshair.
2. Bake optical offsets into the **SVG artwork's internal `viewBox` padding** rather than ad-hoc CSS margins on every button instance, so toggling between `Play` and `Pause` keeps both icons feeling concentric.
3. Apply **optical overshoot (`+1%–3%`)** to circular bowls and pointed apexes alongside flat squares of the same nominal height so circles never look smaller than rectangles.
4. Inspect alignment by toggling icon states in place inside a fixed frame — any perceptible lateral jump signals an uncompensated visual centroid.

## Symptom Triggers & Multilingual Aliases

- **EN**: play button looks off center, optical alignment, visual balance, ink centroid, icon alignment shift, triangle centering
- **ZH**: 视觉居中、视觉对齐、播放键看起来偏左、换图标时重心晃、图标重心偏移、视觉平衡
