# Vox Explainer (杂志拼贴解说风) — Reference Specification

- **Canonical Slug**: `vox-explainer`
- **Spell No.**: `#903`
- **Chapter**: CH. VI · Video & Motion (视频动效)
- **Aliases**: 杂志拼贴解说风 · Vox エクスプレイナー
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/vox-explainer
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/vox-explainer
- **Live Markdown API**: https://spelltip.com/api/spells/vox-explainer.md

## Core Insight

Explainer videos look like sterile slides? Layer archival paper grain, animated highlighter wipes, clipped headlines, and 12fps boiling-line ink.

> 中文要点：做知识科普视频总像廉价网课课件？Vox 那种纸感底纹、荧光笔划线与手绘定格拼贴，叫 Vox Explainer。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Make a Vox-style editorial explainer animation in Remotion with warm paper texture, clipped newspaper cards, a sweeping yellow highlighter, and hand-drawn arrows.
> 帮我用 Remotion 做一个 Vox 科普视频那种风格：米白纸质底色、报纸剪报弹出、黄色荧光笔划重点、带一点手绘定格感。

### Canonical Prompt Spec (After)

```text
Style this Remotion explainer in Vox Editorial Collage craft: set the canvas to warm archival newsprint (#F4EFE6) with subtle 4% paper grain and deep charcoal ink (#1C1B18); pop clipped document/headline cards onto the stage with crisp offset paper shadows and slight organic rotation (-2deg..2deg); emphasize key phrases using an animated Highlighter Wipe (#F6D84E behind text via clip-path: inset(0 X% 0 0) with eased timing, never instant boxes); and draw hand-annotated SVG arrows/circles on a quantized 12fps clock (Math.floor(frame / 2.5)) cycling 3 slight path offsets (Boiling Line) for tactile editorial warmth.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Replay the collage sequence or switch highlighter ink colors while scrubbing across the 12fps annotation frames.
- **CAST: OFF (Default Failure)**: Sterile white background with an instant yellow box and rigid straight graphics.
- **CAST: ON (With Vox Explainer)**: Warm newsprint grain, tilted offset-shadow clippings, an eased highlighter wipe, and 12fps boiling-line ink callouts.

## Engineering Notes

Educational videos built in code often look sterile because crisp vector shapes gliding at 60fps feel clinical and synthetic. **Vox Explainer** (editorial motion collage) injects tactile print warmth—archival newsprint texture, animated highlighter strokes, tilted document clippings, and deliberately lower-frame-rate hand annotations.

### Motion Grammar Rules

1. **Warm Archival Ground**: replace sterile `#FFFFFF` with warm newsprint (`#F4EFE6`), deep charcoal ink (`#1C1B18`), and subtle `4%` paper grain.
2. **Tilted Clippings with Offset Paper Shadows**: pop quotes, headlines, and sticky callouts onto the stage at gentle organic angles (`-2deg..2deg`) with crisp hard-offset shadows.
3. **Animated Highlighter Wipe**: paint emphasis behind key text from left to right using an eased `clip-path: inset(0 X% 0 0)` sweep (`#F6D84E`) rather than an instant yellow rectangle.
4. **12fps Boiling Line Annotations**: quantize hand-drawn SVG arrows and circles to `12fps` (`Math.floor(frame / 2.5)`) cycling 3 subtle path variants so ink annotations feel genuinely hand-animated.

## Symptom Triggers & Multilingual Aliases

- **EN**: vox explainer, editorial collage video, highlighter wipe, boiling line, posterize time 12fps, remotion explainer style, paper texture motion
- **ZH**: 科普视频风格、Vox风格、荧光笔划线、剪报拼贴、手绘箭头、定格动画感、知识解说视频
