# Sprite Stacking (精灵堆叠) — Reference Specification

- **Canonical Slug**: `sprite-stacking`
- **Spell No.**: `#136`
- **Chapter**: CH. III · Game Feel (游戏手感)
- **Aliases**: 精灵堆叠 · スプライトスタッキング
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/sprite-stacking
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/sprite-stacking
- **Live Markdown API**: https://spelltip.com/api/spells/sprite-stacking.md

## Core Insight

How 2D pixel games pull off crisp, 360° rotatable fake-3D cars and towers without a single polygon—Sprite Stacking.

> 中文要点：2D 像素游戏不建一个 3D 模型、却能做出 360° 丝滑旋转的立体伪 3D 赛车与哨塔？这招叫 Sprite Stacking。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Make this top-down 2D pixel car look 3D and rotate smoothly in 360 degrees without using Three.js or 3D models.
> 不用 3D 建模和 Three.js，帮我用纯 2D 像素做出那种能 360° 旋转的像素伪 3D 立体效果。

### Canonical Prompt Spec (After)

```text
Render pseudo-3D rotatable pixel art using Sprite Stacking: author an object as a bottom-to-top strip of N horizontal 2D pixel cross-section slices (e.g., 12–24 layers), draw every slice rotated by the exact same yaw angle θ with an upward vertical offset y - z * sliceStep (foreshortening ground Y by ~0.62 for 3/4 pitch), apply subtle bottom-to-top height ambient occlusion shading plus a ground contact shadow, and keep nearest-neighbor pixel snapping enabled (imageSmoothingEnabled = false).
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Rotate the pixel vehicle 360° and explode the vertical stack to inspect how the 2D cross-sections form volume.
- **CAST: OFF (Default Failure)**: All layers collapse onto ΔY = 0px, spinning like a flat paper-thin top-down sticker with zero depth, wheels, or floating rear wing.
- **CAST: ON (With Sprite Stacking)**: Offsetting 12 identical-angle 2D pixel slices upward by 1px per layer with height AO and ground shadow extrudes a crisp, 360° rotatable pseudo-3D object.

## Engineering Notes

Rotating a flat top-down 2D sprite spins it like a paper sticker glued to the floor — zero height, zero overhangs, zero volume. **Sprite Stacking** (also known as sliced sprites) fakes a full 360° rotatable voxel object inside any pure 2D renderer by slicing a 3D form horizontally into `N` flat pixel cross-sections and stamping them bottom-to-top with a tiny vertical `-Y` offset.

### Engineering Mechanics

1. **Author a Horizontal Slice Sheet**: divide the object vertically from ground to roof into `12–24` sequential 2D pixel cross-sections (`slice[0]` wheels/base up to `slice[N - 1]` roof/spire).
2. **Rotate Every Slice by One Shared Yaw `θ`**: in a tight `for (let z = 0; z < N; z++)` loop, rotate every slice identically around the same pivot and stamp it upward at `screenY = baseY - z * sliceStep` (foreshortening ground `Y` by `~0.62` for a classic 3/4 orthographic tilt).
3. **Add Height AO & Ground Shadow**: subtly darken lower slices (`0.72× → 1.04×`) so vertical walls separate cleanly from exposed roofs, and cast a flat dithered ground shadow beneath `z = 0` to anchor overhangs like floating spoilers or battlements.
4. **Lock to Nearest-Neighbor Pixels**: disable bilinear filtering (`imageSmoothingEnabled = false`) — or inverse-map each slice onto an integer virtual pixel buffer — to avoid muddy anti-aliased edges and mixed-size "mixels" while spinning.

## Symptom Triggers & Multilingual Aliases

- **EN**: sprite stacking, fake 3d pixel art, pseudo 3d pixel, 2.5d pixel art, sliced sprites, voxel style 2d sprite, rotatable top-down pixel art, stacked 2d layers
- **ZH**: 精灵堆叠、像素伪3D、像素伪3d、伪3D像素、切片堆叠、2.5D像素、像素立体旋转、纸片叠3D
