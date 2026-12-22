# Dither Dissolve (拜耳抖动转场) — Reference Specification

- **Canonical Slug**: `dither-dissolve`
- **Spell No.**: `#345`
- **Chapter**: CH. II · Interaction Craft (交互工艺)
- **Aliases**: 拜耳抖动转场 · ベイヤーディザー転換
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/dither-dissolve
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/dither-dissolve
- **Live Markdown API**: https://spelltip.com/api/spells/dither-dissolve.md

## Core Insight

Swap entire UI worlds through a phase-locked 4×4 Bayer dither curtain so every 4px cell snaps binary in place with amber sparks.

> 中文要点：用相位锁定的 4×4 Bayer 有序抖动帘幕切换整屏世界：每个 4px 像素原地二值开关并点亮前沿火花，告别发糊羽化与纱窗滑移感。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Replace this blurry gradient fade transition with a crisp 1-bit 4x4 Bayer pixel dither dissolve curtain where pixels flip on in place without sliding and sparkle along the transition frontier.
> 把这个发糊的平滑渐变转场改成相位锁定的 4×4 Bayer 像素抖动溶解帘幕：用纯 CSS SVG mask 按 16px 整数倍步进，像素原地开关不滑移，并在溶解前沿点亮琥珀色像素火花。

### Canonical Prompt Spec (After)

```text
Implement a phase-locked 4x4 Bayer Dither Dissolve curtain transition: prebuild a crisp-edged SVG data-URI mask with 4px pixel cells (16px tile period), a 22-tile ordered-dither threshold ramp (levels 15..1), and 4-row vertical stagger [0, -1, 1, 0] to break vertical banding; animate CSS mask-position across 1088px with steps(34, end) (exact 32px = 2x16px multiples) so every 4x4px cell flips binary ON/OFF in place with zero lateral screen-door drift; layer a synced frontier spark SVG lighting only cells where bayer[y][x] === threshold; and bypass animation instantly under prefers-reduced-motion: reduce.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Trigger a full A ↔ B curtain wipe (Space / click), scrub to step 16/34 to inspect the 352px dissolve ramp, and toggle 0.25× slow-mo.
- **CAST: OFF (Default Failure)**: A smooth unquantized linear-gradient wipe drifts continuously across the stage, muddying high-contrast scenes into grey alpha haze with zero discrete pixel structure or frontier energy.
- **CAST: ON (With Dither Dissolve)**: A 16px phase-locked 4×4 Bayer SVG mask steps in exact 32px increments via steps(34, end) with [0, -1, 1, 0] row stagger—every 4×4px pixel flips cleanly in place as crisp amber/bone sparks trace the frontier.

## Engineering Notes

Swapping two radically different UI worlds with a soft `linear-gradient` wipe or `opacity` crossfade creates a muddy translucent mid-state—and sliding a bitmap pattern smoothly across the viewport produces an ugly "screen-door" sliding artifact where dots drift sideways. A **Dither Dissolve** (specifically a **Phase-Locked 4×4 Bayer Ordered-Dither Curtain**) reveals the incoming layer through a crisp 1-bit pixel matrix whose cells stay nailed to their exact screen coordinates and snap binary ON/OFF in Bayer threshold order.

### Engineering Mechanics

1. **Phase-Locked Stepping (`16px` Tile Period)**: combine `4px` crisp pixel cells with the canonical `4×4` Bayer matrix (`0..15`) to form a `16×16px` repeating period. Animate `mask-position` strictly with `steps(34, end)` across `1088px` (`32px = 2 × 16px` per step) so every `4×4px` pixel stays stationary on screen and snaps cleanly in place—never sliding like a moving mesh.
2. **Vertical Row Stagger (`[0, -1, 1, 0]`)**: apply a subtle `±1` threshold offset across 4 vertical tile rows (`64px` repeating height) to break stiff vertical banding while preserving exact `16px` horizontal phase lock.
3. **Frontier Pixel Sparks (`bayer[y][x] === threshold`)**: layer a synchronized SVG overlay lighting only the exact frontier cells where `bayerRow[bx] === threshold` in warm amber (`#F5A623`) or bone-white (`#EDE9DC`), creating crisp pixel sparks along the dissolve contour.
4. **Zero-JS Compositing & Reduced-Motion Bypass**: bake both mask and spark strip once as `shape-rendering="crispEdges"` SVG data-URIs driven purely by CSS `mask-position` / `background-position` keyframes, and skip directly to the target state with zero flicker under `prefers-reduced-motion: reduce`.

## Symptom Triggers & Multilingual Aliases

- **EN**: dither dissolve, bayer dither transition, phase locked mask transition, ordered dither curtain wipe, 1-bit pixel dissolve css, svg mask steps transition, frontier pixel sparks, css mask-position steps
- **ZH**: 拜耳抖动转场、像素溶解转场、相位锁定抖动遮罩、4x4 Bayer 转场、1-bit 转场动效、SVG mask-position steps、前沿像素火花、dither dissolve
