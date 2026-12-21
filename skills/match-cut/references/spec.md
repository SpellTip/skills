# Match Cut (匹配剪辑) — Reference Specification

- **Canonical Slug**: `match-cut`
- **Spell No.**: `#906`
- **Chapter**: CH. VI · Video & Motion (视频动效)
- **Aliases**: 匹配剪辑 · マッチカット
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/match-cut
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/match-cut
- **Live Markdown API**: https://spelltip.com/api/spells/match-cut.md

## Core Insight

7-second launch teasers feel like sluggish slideshows? Pin the emblem dead-center (50%, 50%), hard-cut across 25 accelerating-to-braking Graphic Match Cut scenes with Bayer dither & silkscreen ink, and score it with cut-locked 4-layer BGM.

> 中文要点：7 秒产品预告片总像廉价匀速轮播图？把 Logo 死钉画布正中心、25 镜轮盘减速硬切并叠加 Bayer 抖动与 4 轨同步 BGM 的图形匹配剪辑技法，叫 Match Cut。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Make a viral 7-second Remotion Graphic Match Cut / Logo Match Cut brand teaser where the logo stays dead-center across 25 rapidly decelerating 0ms hard cuts with scrolling/rotating Bayer dither & silkscreen scenes and synced 4-layer BGM before typing out the brand name.
> 帮我用 Remotion 做一个 7 秒高冲击 Match Cut（中心锚点图形匹配剪辑）品牌预告片：Logo 全程死锁画面正中心不变位置，周围背景持续滚动/旋转并融入 Bayer 科技抖动与丝网半调质感，25 镜按轮盘减速曲线 0ms 硬切并同步 4 轨马林巴/808/合成器 BGM，最后逐字打出品牌名。

### Canonical Prompt Spec (After)

```text
Direct this 7-second Remotion product teaser as a center-locked Graphic Match Cut (Logo Match Cut montage): pin the brand emblem to the exact viewport center (50%, 50%) at constant scale across 24 pre-lockup shots with zero positional drift, flipping only its light/dark polarity to maintain >= 4.5:1 WCAG contrast; keep every surrounding backdrop alive with continuous internal motion (opposing horizontal scrolling marquees, vertical rolling capability lists, counter-rotating circular typography rings, zooming squircle tunnels, spinning optical vortices, orbiting 3D cards) so motion orbits a motionless center anchor; drive every scene boundary with a monotonically decelerating roulette schedule (210 frames @ 30fps scaling from 2-frame bursts up to 22-26 frames) using 0ms hard cuts with zero crossfades; restrict the entire reel to a 3-color palette enriched with 4x4 ordered Bayer tech dithering and 45-degree variable-radius silkscreen halftone ink textures; score it with cut-locked 4-layer BGM (pentatonic marimba/kalimba ratchet with slapback echo, deep 808 sub-bass kicks, sweeping filtered synth pad); and resolve on the final hold by gliding the emblem left while typing out the wordmark character-by-character over a shimmering Fmaj9 chord.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Click ♪ BGM to replay the 210-frame (7s) roulette Match Cut with 4-layer synth/808/marimba audio, or switch 3-color brand palettes.
- **CAST: OFF (Default Failure)**: 1-bit wireframe uniform 35-frame slides with soft crossfades, monotone ding audio, and a brand emblem that drifts to a new corner every cut.
- **CAST: ON (With Match Cut)**: Pixel-locked (50%, 50%) center emblem anchored across 25 exponentially decelerating hard cuts with live scrolling/rotating Bayer dither & silkscreen scenes, synced 4-layer BGM, and a terminal type-out lockup.

## Engineering Notes

Most AI-generated launch teasers cycle through uniform slides with soft crossfades and a drifting logo—viewers scroll past in half a second. A center-locked **Match Cut** (specifically a **Graphic Match Cut** / **Logo Match Cut** montage) pins the brand mark to one unmoving visual anchor while accelerating-to-braking scenes flash around it over cut-locked procedural BGM.

### Motion Grammar Rules

1. **Zero-Drift Center Anchor**: pin the brand emblem to `(50%, 50%)` at constant scale across every shot so the viewer's fovea never re-acquires focus even at 15 cuts/sec; flip only its light/dark polarity for `>= 4.5:1` WCAG contrast.
2. **Motion Around Stillness**: keep every surrounding backdrop alive with continuous internal movement—opposing horizontal marquees, rolling vertical feature lists, counter-rotating circular type rings, zooming squircle tunnels, and animated 4×4 Bayer tech-dither / 45° silkscreen halftone waves.
3. **Monotonic Roulette Deceleration**: replace constant pacing with a strictly non-decreasing frame schedule (`2f -> 2f -> 3f -> 4f -> 6f -> 9f -> 15f -> 22f -> Lockup`) using `0ms` hard cuts and zero crossfades.
4. **Cut-Locked 4-Layer BGM**: score every cut with pentatonic marimba/kalimba plucks + slapback echo, punchy 808 sub-bass hits, and a sweeping filtered synth pad that resolves into a character-by-character wordmark type-out over a shimmering `Fmaj9` chord.

## Symptom Triggers & Multilingual Aliases

- **EN**: match cut, graphic match cut, logo match cut, match cut montage, decelerating match cut, 7 second launch video, logo sting, remotion match cut
- **ZH**: 匹配剪辑、图形匹配剪辑、中心锚点快切、Logo快切、7秒产品预告片、品牌快闪视频、轮盘减速剪辑、Remotion匹配剪辑
