# Kinetic Typography (动态排版快剪) — Reference Specification

- **Canonical Slug**: `kinetic-typography`
- **Spell No.**: `#901`
- **Chapter**: CH. VI · Video & Motion (视频动效)
- **Aliases**: 动态排版快剪 · キネティック・タイポグラフィ
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/kinetic-typography
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/kinetic-typography
- **Live Markdown API**: https://spelltip.com/api/spells/kinetic-typography.md

## Core Insight

AI promo videos look like slow PowerPoint fades? Lock bold type to a beat grid with masked baseline reveals and hard polarity cuts.

> 中文要点：AI 做的文字宣传片总像 PPT 淡入淡出？苹果发布会那种踩点硬切与遮罩弹入，叫 Kinetic Typography。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Build a punchy Apple-style fast text promo video in Remotion with giant bold typography and beat-synced cuts instead of slow fades.
> 帮我用 Remotion 做一个像苹果发布会那样节奏很快、字体很大很有冲击力的文字宣传片，别像普通 PPT 淡入淡出。

### Canonical Prompt Spec (After)

```text
Direct this Remotion sequence in authentic Kinetic Typography (Apple "Don't Blink" style): lock every scene cut to a fixed BPM beat grid (e.g., 120 BPM = 15 frames per beat at 30fps) using hard cuts with zero crossfades; fill 70%+ of the viewport with tight-tracked bold grotesque display type (letter-spacing: -0.04em, line-height: 0.92); animate words via Masked Baseline Reveals (overflow: hidden parent + translateY(115% -> 0%) driven by snappy spring({ damping: 15, stiffness: 240, mass: 0.8 })) instead of opacity fades; and punctuate climax beats with full-frame polarity inversions (black-on-white <-> white-on-black) and abrupt scale jumps.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Replay from frame 0 or scrub across the 120 BPM beat markers on the 30fps timeline.
- **CAST: OFF (Default Failure)**: Small centered copy fades linearly in and out with zero rhythm, mask framing, or contrast shifts.
- **CAST: ON (With Kinetic Typography)**: Full-bleed tight-tracked display type snaps up through baseline masks on exact BPM beats with a hard polarity inversion.

## Engineering Notes

When asked to build a Remotion promo video, AI coding agents almost always default to centered body-sized text slowly fading from `opacity: 0` to `1`—the unmistakable signature of a cheap slide deck. **Kinetic Typography** (made iconic by Apple's "Don't Blink" films and Stripe launch teasers) treats type itself as the camera, actor, and percussion.

### Motion Grammar Rules

1. **Beat-Locked Hard Cuts**: derive every `<Sequence>` start frame from a fixed BPM (`framesPerBeat = Math.round((60 / bpm) * fps)`) and cut cleanly on beat boundaries with zero mushy crossfades.
2. **Masked Baseline Reveals**: wrap each word or line in an `overflow: hidden` clipping box and slide it upward from `translateY(115%)` to `0%` using a crisp underdamped `spring({ damping: 15, stiffness: 240, mass: 0.8 })`.
3. **Viewport-Filling Scale & Tight Tracking**: let headline words occupy `65%–80%` of the frame width with tight grotesque tracking (`-0.04em`) and compact leading (`0.92`).
4. **Polarity Inversion Climax**: punctuate the punchline beat with a single-frame full-viewport color flip (off-white on obsidian <-> obsidian on off-white, or signal red accent) to reset visual attention instantly.

## Symptom Triggers & Multilingual Aliases

- **EN**: kinetic typography, remotion text animation, apple dont blink style, beat synced cuts, masked baseline reveal, promo video intro, text looks like powerpoint
- **ZH**: 动态排版、苹果发布会风、快剪文字、文字动画像PPT、宣传片片头、踩点字幕、Remotion文字动画
