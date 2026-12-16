# Smear Frames (涂抹残影帧) — Reference Specification

- **Canonical Slug**: `smear-frames`
- **Spell No.**: `#119`
- **Chapter**: CH. III · Game Feel (游戏手感)
- **Aliases**: 涂抹残影帧 · スメアフレーム
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/smear-frames
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/smear-frames
- **Live Markdown API**: https://spelltip.com/api/spells/smear-frames.md

## Core Insight

Bridge 150° single-frame weapon leaps with a crisp 1–2 frame tapered crescent silhouette—fluid blade speed without muddy motion blur.

> 中文要点：用 1–2 帧锐利渐隐的弧形剪影桥接 150° 挥砍空隙，告别瞬移割裂感与糊成一团的后期模糊。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Make ultra-fast sword slashes readable instead of looking like the blade teleported between windup and follow-through.
> 高速挥剑的帧间跨度太大像瞬移一样，看不清斩击轨迹，想加上动漫和像素动作游戏那种锐利弧形涂抹残影帧。

### Canonical Prompt Spec (After)

```text
Implement procedural Smear Frames for fast weapon swings: whenever single-step angular sweep exceeds 45 deg/frame (or tip displacement > weaponWidth), replace the rigid weapon for strictly 1–2 peak-velocity frames with a bridged polar crescent ribbon spanning prevAngle to currAngle—solid white-hot leading edge, tapered pinched trailing horn with directional density falloff and concentric speed grooves—then snap immediately back to the crisp rigid weapon silhouette on deceleration.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Click or press Space to unleash overhead cleaves and rising uppercuts; hold pointer or Shift for 0.18× slow-mo frame loupe.
- **CAST: OFF (Default Failure)**: The rigid greatsword snaps from behind the helm to low follow-through across 160° in a single jump—leaving empty air and hollow gap ticks on the shutter strip.
- **CAST: ON (With Smear Frames)**: Across the exact 2 peak-velocity frames, a razor-crisp 1-bit Bayer crescent bridges windup to follow-through with a white-hot leading rim, carved speed grooves, and instant rigid snap-back.

## Engineering Notes

A fast sword slash or melee cleave can sweep `150°+` across just two 60fps frames, leaving a huge empty gap between windup and follow-through that makes the weapon look like it teleported. Post-process motion blur smears pixels into grey mud; **Smear Frames** replace that gap with an intentional, razor-sharp graphic crescent connecting `prevPose` to `currPose`.

### Engineering Mechanics

1. Trigger smear geometry whenever single-step angular sweep exceeds **`|Δθ| > 45°`** (or weapon tip displacement exceeds `spriteWidth`).
2. Construct a **bridged polar crescent ribbon** spanning `prevAngle → currAngle` with an expanding leading edge (`rOut`) and a sharply pinched trailing horn (`rIn`) rather than stamping ghost copies.
3. Encode **swing direction inside a single frozen frame** by keeping the leading cutting edge solid/white-hot while tapering density and carving concentric speed-grooves along the trailing arc.
4. Restrict the smear strictly to **1–2 peak-velocity frames** (~40–85ms total), then snap cleanly back to the crisp rigid blade silhouette on deceleration so the weapon never feels rubbery.

## Symptom Triggers & Multilingual Aliases

- **EN**: smear frames, sword slash arc smear, fast swing looks like teleport, sakuga motion smear animation, weapon swing trail ribbon, high speed attack readability
- **ZH**: 涂抹残影帧、动态涂抹帧、剑气刀光弧形、挥剑像瞬移、打击感刀光、动画残影桥接
