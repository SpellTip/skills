# Isometric Pixel Art (等距像素画) — Reference Specification

- **Canonical Slug**: `isometric-pixel-art`
- **Spell No.**: `#141`
- **Chapter**: CH. III · Game Feel (游戏手感)
- **Aliases**: 等距像素画 · 等角ピクセルアート
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/isometric-pixel-art
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/isometric-pixel-art
- **Live Markdown API**: https://spelltip.com/api/spells/isometric-pixel-art.md

## Core Insight

Want a flat 2D pixel map to rise into crisp 3D without blurry 30° jaggies? Transform it with 2:1 Isometric Pixel Art.

> 中文要点：想让平面的 2D 像素地图瞬间立成硬朗的 3D 微缩场景、还不带 30° 锯齿？告诉 AI 用 2:1 等距像素画（Isometric Pixel Art）完成 2D 转 3D。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Render this miniature tactical game map in authentic 2:1 Isometric Pixel Art with crisp 2px-across 1px-down integer edges (zero anti-aliasing jaggies), accurate screen-to-tile mouse picking, Painter's Algorithm (tx + ty, tz) depth sorting so units walk cleanly behind towers, and 3-tone directional shading with a 1px bright inner Y-ridge.
> 用正统 2:1 等距像素画渲染这张微缩战棋地图：锁死水平 2px 垂直 1px 的整数像素斜边（禁用抗锯齿与 30° 浮点锯齿）、实现精确的屏幕坐标反算格子拾取、用画家算法（tx + ty, tz）统一排序方块与移动角色避免穿模，并加上三面明暗与 1px 亮色 Y 字内棱。

### Canonical Prompt Spec (After)

```text
Transform a flat 2D top-down pixel tilemap into crisp 2:1 dimetric 3D Isometric Pixel Art (zero 30° floating-point jaggies): rotate the 2D orthogonal grid 45° and squash vertically 0.5× into exact 2px-across, 1px-down integer diamonds (arctan(0.5) ≈ 26.565°, e.g. 24×12 or 32×16 logical pixels with imageSmoothingEnabled = false and integer upscaling); extrude tile heights along -Y via sx = originX + (tx - ty) * (tileW / 2), sy = originY + (tx + ty) * (tileH / 2) - tz * elevStep with exact inverse screen-to-tile picking; sort all blocks and moving sprites back-to-front by Painter's Algorithm key (tx + ty, tz); and paint 3-value directional face shading (lit top, mid-tone left, shaded right) with a 1px bright inner Y-ridge and dark outer contour.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Toggle CAST OFF/ON to watch the flat 2D top-down pixel grid rotate 45°, squash into 2:1 diamonds, and extrude upward into 3D isometric blocks; click tiles to edit height, tap 2D→3D to replay, and inspect the 4× Pixel Loupe.
- **CAST: OFF (Default Failure)**: A flat 2D orthogonal top-down pixel tilemap with zero elevation, zero 3D volume, and a 2D flat scout token walking on a single plane.
- **CAST: ON (With Isometric Pixel Art)**: A crisp 2:1 dimetric 3D pixel diorama (2-2-2-2 edges, zero 30° jaggies), 3-tone shading with a 1px bright inner Y-ridge and ambient occlusion, accurate tile picking, and Painter's Algorithm sorting around the patrolling scout.

## Engineering Notes

True `30°` mathematical isometric projection (`cos 30° ≈ 0.866`) looks crisp in vector CAD (see `Isometric Technical Drawing`), but on a low-resolution pixel grid its irrational slope breaks every diagonal into uneven **`2-1-2-2-1` jaggies** and blurry anti-aliased seams. Classic tactics and city-builder games (*Into the Breach*, *Tactics Ogre*, *Habbo*, *RollerCoaster Tycoon*) lock **Isometric Pixel Art** to an exact **2:1 integer dimetric step** (`arctan(0.5) ≈ 26.565°`), paired with Painter's Algorithm depth sorting and crisp 3-value face shading.

### Engineering Mechanics

1. **Lock Exact `2:1` Integer Tile Geometry (`26.565°`)**: replace `cos(30°)` floats with integer diamonds where every diagonal advances strictly **2px horizontally per 1px vertically** (e.g., `24×12` or `32×16` logical pixels, upscaled at integer multiples with `imageSmoothingEnabled = false` and `image-rendering: pixelated`).
2. **Symmetric Forward Projection & Inverse Mouse Picking**: project tile `(tx, ty, tz)` to `sx = originX + (tx - ty) * (tileW / 2)`, `sy = originY + (tx + ty) * (tileH / 2) - tz * elevH`, and invert `tx = floor((dx / halfW + dy / halfH) / 2)`, `ty = floor((dy / halfH - dx / halfW) / 2)` (testing elevated blocks front-to-back first) so clicks hit tall towers accurately.
3. **Painter's Algorithm Back-to-Front Sort (`tx + ty, tz`)**: sort every static block and moving sprite together by diagonal depth `tx + ty` (tie-breaking by elevation `tz`) so characters naturally walk *behind* foreground towers and *in front of* back walls with zero clipping.
4. **3-Value Lighting, 1px Inner Y-Ridge & Sel-Out Contour**: separate top (brightest), left (mid-tone), and right (deep shadow) faces with a crisp **1px bright inner Y-seam** where the three faces meet, dark outer contours on air-exposed silhouettes, and subtle ambient occlusion on adjacent lower tiles.

## Symptom Triggers & Multilingual Aliases

- **EN**: isometric pixel art, 2d to 3d pixel art, 2:1 dimetric projection, isometric tilemap, painter algorithm sort, isometric mouse picking, tactics game pixel grid, 26.565 degree isometric
- **ZH**: 等距像素画、2D转3D像素、2:1像素斜率、等距瓦片地图、画家算法深度排序、等距坐标拾取、战棋像素网格、isometric pixel art
