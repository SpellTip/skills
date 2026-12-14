# Camera Dead Zone (镜头死区) — Reference Specification

- **Canonical Slug**: `camera-dead-zone`
- **Spell No.**: `#121`
- **Chapter**: CH. III · Game Feel (游戏手感)
- **Aliases**: 镜头死区 · カメラデッドゾーン
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/camera-dead-zone
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/camera-dead-zone
- **Live Markdown API**: https://spelltip.com/api/spells/camera-dead-zone.md

## Core Insight

Why Hollow Knight’s camera stays rock-steady when you turn around or micro-step—an invisible Camera Dead Zone.

> 中文要点：为什么动作神作里角色原地转身、小步走位时背景稳如磐石？画面中央藏着一个 Camera Dead Zone。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Stop the camera from twitching every time the player takes tiny steps or turns around in place.
> 玩家微调走位或者原地转身时镜头也跟着乱晃，背景老在飘，想让镜头稳重一点。

### Canonical Prompt Spec (After)

```text
Implement a 2D Camera Dead Zone: define a central tolerance window (width 24%–34% of viewport, vertical margin absorbing routine hops), keep targetCam unchanged while the player moves inside the box, shift targetCam only by the exact boundary overflow once the player pushes an edge, and smoothly damp camera position via 1 - Math.exp(-9.5 * dt).
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Pace left and right inside the center box, then sprint across its dashed boundary.
- **CAST: OFF (Default Failure)**: Every tiny turn or micro-step drags the background pillars and lanterns violently back and forth.
- **CAST: ON (With Camera Dead Zone)**: The world stays completely stationary inside the dead zone and pans smoothly only when pushing past the left or right edge.

## Engineering Notes

Hard-locking `camera.x = player.x` drags the entire world back and forth every time the player nudges two steps left, dodges a projectile, or turns around on a ledge — causing visual fatigue and breaking spatial landmarks. A **Camera Dead Zone** absorbs micro-movements inside a calm central window and engages scrolling only when the player commits to crossing an edge.

### Engineering Mechanics

1. Define an invisible dead-zone box around `camPos` — typically **20%–34%** of viewport width horizontally, plus an asymmetric vertical window so routine hops never jolt the ground line.
2. While `playerX` remains inside `[camX - halfW, camX + halfW]`, leave `targetCamX` completely unchanged so background pillars and landmarks stay rock-steady.
3. Once `playerX` crosses the left or right boundary, push `targetCamX` strictly by the edge overflow (`playerX - halfW` on right exit, `playerX + halfW` on left exit).
4. Smoothly interpolate `camX` toward `targetCamX` with frame-rate-independent exponential damping `1 - Math.exp(-lambda * dt)` and snap to the pixel grid on render.

## Symptom Triggers & Multilingual Aliases

- **EN**: camera dead zone, camera twitches on tiny steps, background shakes when turning, camera deadzone box, stable platformer camera, stop camera following micro movements
- **ZH**: 镜头死区、微调走位镜头也晃、原地转身背景乱晃、相机死区框、镜头稳像、稳定跟拍镜头
