# Trauma-Based Screen Shake (创伤值震屏) — Reference Specification

- **Canonical Slug**: `trauma-based-screen-shake`
- **Spell No.**: `#115`
- **Chapter**: CH. III · Game Feel (游戏手感)
- **Aliases**: 创伤值震屏 · トラウマ値スクリーンシェイク
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/trauma-based-screen-shake
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/trauma-based-screen-shake
- **Live Markdown API**: https://spelltip.com/api/spells/trauma-based-screen-shake.md

## Core Insight

Small hits and boss explosions shaking identically with Math.random()? Scale smooth Perlin camera rumble by trauma².

> 中文要点：大撞小撞震屏一样硬、收尾像突然刹停？用线性衰减创伤值平方（T²）驱动连续噪声震屏。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Make camera screen shake scale with hit strength, stack naturally on combos, and settle smoothly without shaking the HUD.
> 把震屏改成能区分轻重打击、连击可叠加且收尾顺滑的物理震动，同时不要让血条 HUD 跟着抖。

### Canonical Prompt Spec (After)

```text
Implement Trauma-Based Screen Shake on the world camera: store trauma clamped in [0, 1], add impact-weighted impulses (+0.28 light, +0.75 heavy), decay linearly (trauma = max(0, trauma - 0.85 * dt)), compute shake = trauma * trauma, drive offsetX/offsetY (max 14px) and rotation (max 2.2deg) with 3-seed 1D smooth Perlin noise instead of Math.random(), keep HUD unshaken, and respect a user shakeScale multiplier.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Tap for a light sky-bolt (+0.34), then detonate the rune keg or stack heavy meteors (+0.76) while watching the locked pixel HUD and seismograph.
- **CAST: OFF (Default Failure)**: Fixed-timer Math.random() shakes identically for tiny bolts and massive meteors with 0° roll, jitters the HUD with the world, and snaps dead abruptly.
- **CAST: ON (With Trauma-Based Screen Shake)**: Linear trauma decay mapped through T² × 2-octave 1D Perlin noise scales smoothly from light tremors to rolling ±3° quakes with a silky tail and rock-steady HUD.

## Engineering Notes

Hard-coding a fixed `shakeTimer = 200ms` with `Math.random()` makes a weak footstep jitter identically to a boss explosion, vibrates with harsh white-noise static, and snaps dead abruptly when the timer hits zero. **Trauma-Based Screen Shake** (popularized by Squirrel Eiserloh's GDC talk) accumulates normalized `trauma ∈ [0, 1]` that decays linearly while driving smooth Perlin translation and micro-rotation by `trauma²`.

### Engineering Mechanics

1. Maintain a single scalar `trauma ∈ [0, 1]`: impacts add weighted impulses (`trauma = Math.min(1, trauma + weight)`, e.g. `+0.25` light vs. `+0.75` heavy) while each tick decays linearly (`trauma = Math.max(0, trauma - decay * dt)`).
2. Derive non-linear shake amplitude via **`shake = trauma * trauma`** (or `trauma³`) so rapid combo stacks surge dramatically while the tail tapers gently to stillness.
3. Sample **1D Perlin/value noise** at three independent seeds (`noise(seed, t * freq)`) for `offsetX`, `offsetY`, and tiny `rotationDeg` (`±2°`)—continuous motion feels physical, whereas `Math.random()` looks like a broken render.
4. Shake strictly the **world camera layer** while locking HUD health bars and reticles stationary, and expose a user accessibility scale (`0%–100%`).

## Symptom Triggers & Multilingual Aliases

- **EN**: trauma based screen shake, camera shake trauma squared, perlin noise screen shake, juicy camera shake unity godot, screen shake stops abruptly, squirrel eiserloh screen shake
- **ZH**: 创伤值震屏、震屏算法、打击感震屏、Perlin 噪声震屏、震屏突然刹停、HUD 不跟着抖
