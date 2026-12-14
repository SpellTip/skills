# Squash & Stretch (挤压与拉伸) — Reference Specification

- **Canonical Slug**: `squash-and-stretch`
- **Spell No.**: `#117`
- **Chapter**: CH. III · Game Feel (游戏手感)
- **Aliases**: 挤压与拉伸 · スクワッシュ＆ストレッチ
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/squash-and-stretch
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/squash-and-stretch
- **Live Markdown API**: https://spelltip.com/api/spells/squash-and-stretch.md

## Core Insight

Same bouncing box—lifeless brick vs. Disney charm. The secret is area-preserving Squash & Stretch.

> 中文要点：同样的方块落到地上，迪士尼里像活物、AI 写的像砖头？秘密就在体积守恒的挤压拉伸。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Make the bouncing block and jumping character deform elastically on takeoff and landing instead of moving like a rigid brick.
> 这个弹跳方块落地和起跳像一块死板砖头，想加上迪士尼那种体积守恒的弹性挤压拉伸效果。

### Canonical Prompt Spec (After)

```text
Add area-preserving Squash & Stretch to the render sprite (never mutating the physics collider): anchor the scale pivot at the bottom contact edge, enforce scaleX * scaleY === 1.0 at all times, stretch along takeoff velocity (scaleY 1.38, scaleX 0.72), squash on impact (scaleX 1.44, scaleY 0.69), and spring back cleanly to (1, 1).
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Drop a cube and inspect its takeoff, apex, and landing frames.
- **CAST: OFF (Default Failure)**: Before impact, on touchdown, and during rebound, the cube stays a rigid 1.0×1.0 brick.
- **CAST: ON (With Squash & Stretch)**: Takeoff stretches vertically (0.72×1.38) and touchdown flattens wide on the floor (1.44×0.69) while strictly conserving W×H = 1.00.

## Engineering Notes

A rigid block bouncing off a floor looks like a lifeless stone brick because nothing registers compression, velocity, or weight. **Squash & Stretch**—the #1 principle of Disney animation—elongates a sprite along velocity during takeoff (`W 0.72× · H 1.38×`) and flattens it flush on impact (`W 1.44× · H 0.69×`), while keeping **area strictly conserved (`W × H = 1.00`)** so mass feels unmistakably alive.

### Engineering Mechanics

1. Enforce **volume/area conservation**: derive the secondary axis strictly from the primary deformation (`scaleX = 1 / scaleY` in 2D, or `scaleXZ = 1 / Math.sqrt(scaleY)` in 3D) so `W × H = 1.00` at every frame and the body never looks like it inflated or shrank.
2. Anchor the scale pivot at the **bottom contact edge** (`origin-bottom`) during landing squash so feet stay planted flush on the ground instead of hovering above it.
3. Map stretch to vertical velocity on takeoff (`scaleY ≈ 1.38, scaleX ≈ 0.72`), hold a crisp landing squash on touchdown (`scaleX ≈ 1.44, scaleY ≈ 0.69`), and relax back to `(1, 1)` via a snappy damped spring.
4. Keep deformation strictly on the **visual render layer**—never mutate the physics hitbox so floor and wall collisions stay 100% deterministic.

## Symptom Triggers & Multilingual Aliases

- **EN**: squash and stretch, bouncing box feels like rigid brick, landing has no weight, volume preserving deformation, elastic jump squash stretch, disney animation principle
- **ZH**: 挤压与拉伸、方块像砖头、落地没有重量、体积守恒形变、弹性动画手感、落地压扁起跳拉长
