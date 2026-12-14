# Metaballs (融球液桥) — Reference Specification

- **Canonical Slug**: `metaballs`
- **Spell No.**: `#218`
- **Chapter**: CH. I · Visual Craft (视觉工艺)
- **Aliases**: 融球液桥 · メタボール
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/metaballs
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/metaballs
- **Live Markdown API**: https://spelltip.com/api/spells/metaballs.md

## Core Insight

How Apple’s Dynamic Island stretches into a liquid bridge before two pills even touch: Metaballs.

> 中文要点：灵动岛两个胶囊还没碰到就自动拉出液态黏连桥，这种丝滑融合特效叫 Metaballs。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Make these two shapes smoothly melt together like liquid when dragged close, like Dynamic Island.
> 让这两个圆形靠近时像灵动岛或墨水滴一样自然拉丝融合，拉开后再优雅断开。

### Canonical Prompt Spec (After)

```text
Render liquid merging using Metaballs: sum per-drop radial scalar fields F(p) = sum(r_i^2 / max(|p - c_i|^2, eps)) in a canvas/fragment shader and extract the iso-contour at F(p) = 1.0 with smooth anti-aliased thresholding — or apply an SVG feGaussianBlur + high-contrast alpha feColorMatrix (22, -9) gooey filter — so droplets form a concave liquid bridge before hard rims touch and snap cleanly on separation.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Drag one ink droplet close to a second droplet, then pull them back apart.
- **CAST: OFF (Default Failure)**: Two rigid circles preserve an empty gap until their circular outlines physically touch.
- **CAST: ON (With Metaballs)**: Summing scalar fields and extracting the iso-contour forms a concave liquid neck before hard rims touch, thinning cleanly until it snaps apart.

## Engineering Notes

Translating two hard vector circles toward each other produces a sterile geometric Venn intersection until their rims physically collide. **Metaballs** (or the CSS/SVG **gooey effect**) define each drop as a decaying potential field and render the summed iso-surface — causing droplets to reach across empty space with a concave liquid neck before merging seamlessly and pinching apart cleanly when pulled away.

### Engineering Mechanics

1. Evaluate an **implicit scalar field** per pixel: `F(p) = Σ (r_i² / max(|p - c_i|², ε))`, then extract the silhouette at iso-threshold `F(p) >= 1.0`.
2. In SVG/CSS DOM layouts, emulate 2D metaballs using the **gooey filter pipeline**: apply `<feGaussianBlur stdDeviation="10">` followed by a high-slope alpha `<feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9">` to sharpen the blurred union back into a crisp silhouette.
3. Anti-alias shader iso-contours via smooth thresholding (`smoothstep(1.0 - fwidth(F), 1.0 + fwidth(F), F)`) so thin pinching necks stay razor-clean without stair-stepping.
4. Keep blur radius or field falloff tuned to `~25%–35%` of droplet radius so bridges engage right before contact and snap crisply on separation.

## Symptom Triggers & Multilingual Aliases

- **EN**: metaballs, gooey effect, liquid merge, dynamic island merge, blobby droplets, implicit surface, svg goo filter, fluid bridge ui
- **ZH**: 融球液桥、灵动岛融合、黏液效果、两滴液体像两个圆、黏液不会融合、液态融合、融球效果、流体黏连
