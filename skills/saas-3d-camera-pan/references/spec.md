# SaaS 3D Camera Pan (产品界面 3D 运镜) — Reference Specification

- **Canonical Slug**: `saas-3d-camera-pan`
- **Spell No.**: `#902`
- **Chapter**: CH. VI · Video & Motion (视频动效)
- **Aliases**: 产品界面 3D 运镜 · SaaS 3D カメラパン
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/saas-3d-camera-pan
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/saas-3d-camera-pan
- **Live Markdown API**: https://spelltip.com/api/spells/saas-3d-camera-pan.md

## Core Insight

Flat screen recordings feel like a manual? Stage UI inside a tilted 3D viewport with Bezier cursor cues and spotlight camera push-ins.

> 中文要点：把录屏贴进视频平得像说明书？Linear 和 Framer 宣传片那种 3D 倾斜舞台与焦点推拉，叫 SaaS 3D Camera Pan。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Create a Linear-style 3D product launch video in Remotion where a tilted dark UI zooms into a button click with a smooth cursor and spotlight focus.
> 用 Remotion 给我的 SaaS 产品做一个像 Linear / Framer 那种高级感 3D 倾斜展示动画，镜头推近按钮并有光标点击效果。

### Canonical Prompt Spec (After)

```text
Stage this Remotion product demo with a SaaS 3D Camera Pan (Linear / Framer launch style): mount the UI frame on a dark ambient canvas with a subtle radial glow and 1px specular rim; drive a virtual camera rig using perspective(1200px) with restrained tilt (rotateX: 8deg..16deg, rotateY: -12deg..12deg) and damped spring() transforms rather than linear zoom; guide the viewer's eye with a cubic-Bezier virtual cursor that triggers tactile click ripples; and push the camera smoothly into target controls (scale: 1 -> 1.45) while dimming unfocused regions to 35% opacity so every cut has one unmistakable focal point.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Replay the 150-frame camera rig or toggle between PUSH-IN and ORBIT presets while scrubbing.
- **CAST: OFF (Default Failure)**: A flat 2D box linearly scales up on a blank backdrop with no cursor cue, depth, or focal hierarchy.
- **CAST: ON (With SaaS 3D Camera Pan)**: A tilted studio-lit SaaS frame glides through a damped 3D push-in, Bezier cursor ripple, and 35% spotlight dimming around the target state.

## Engineering Notes

Dropping a flat 2D screen recording into a video timeline reads like an internal support tutorial. **SaaS 3D Camera Pan** (the Linear, Framer, and Vercel launch-reel grammar) turns static React UI into a physical product staged under studio lighting with directed camera movement.

### Motion Grammar Rules

1. **Restrained 3D Stage**: wrap the product frame in `perspective(1200px)` with subtle tilt (`rotateX: 8deg..16deg`, `rotateY: -12deg..12deg`), a dark ambient radial backlight, and a crisp `1px` specular top edge.
2. **Mathematically Anchored Zoom**: push the camera into the hero control (`scale: 1 -> 1.45`) using damped springs while compensating `(translateX, translateY)` so the target stays centered inside the safe frame.
3. **Bezier Virtual Cursor & Ripple**: guide the viewer's eye along a curved cubic-Bezier path before triggering a physical button press and expanding click ring.
4. **Spotlight Focus Dimming**: dim non-focal panels to `35%` opacity during the close-up so the viewer sees exactly one action and one outcome per beat.

## Symptom Triggers & Multilingual Aliases

- **EN**: saas launch video, 3d camera pan, linear style demo, framer launch video, remotion product demo, virtual cursor animation, spotlight zoom
- **ZH**: 产品演示视频、SaaS宣传片、Linear风格、3D运镜、录屏太呆板、虚拟光标动画、界面聚焦放大
