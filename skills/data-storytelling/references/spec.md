# Data Storytelling (动态数据叙事) — Reference Specification

- **Canonical Slug**: `data-storytelling`
- **Spell No.**: `#905`
- **Chapter**: CH. VI · Video & Motion (视频动效)
- **Aliases**: 动态数据叙事 · データ・ストーリーテリング
- **Interactive Sandbox (EN)**: https://spelltip.com/en/spell/data-storytelling
- **Interactive Sandbox (ZH)**: https://spelltip.com/zh/spell/data-storytelling
- **Live Markdown API**: https://spelltip.com/api/spells/data-storytelling.md

## Core Insight

Charts in videos lose viewers in two seconds? Isolate one hero series, roll tabular counters, and pause at the inflection point with a crisp callout pin.

> 中文要点：把图表直接塞进视频没人看得懂重点？经济学人和 Spotify Wrapped 那种生长、停顿打标与聚焦压暗，叫 Data Storytelling。

## Symptom Prompt vs. Exact Engineering Spec

### Vague Prompt (Before)

> Build an Economist / Spotify Wrapped style animated data video in Remotion that highlights one main curve, dims comparisons, rolls KPI numbers cleanly, and pauses with a callout at the peak.
> 用 Remotion 做一个像经济学人或年度总结那种高级动态图表视频，主线条顺滑生长并在拐点停顿打标解释，别让一堆彩色柱子乱跳。

### Canonical Prompt Spec (After)

```text
Choreograph this Remotion chart sequence with Data Storytelling discipline (FT / Economist / Spotify Wrapped craft): reserve high-chroma accent color strictly for the single hero series while keeping baseline/comparison series in muted neutral ink (25%-35% opacity); enforce font-variant-numeric: tabular-nums on every animated counter so digits never jitter horizontally; animate lines via stroke-dashoffset and bars via staggered damped springs (4-frame stagger); and insert an explicit 18-24 frame Dramatic Hold at the inflection point where a crisp leader-line Callout Pin pops in to state the takeaway before advancing.
```

## Behavioral Diff (CAST: OFF -> ON)

- **Test Scenario**: Scrub across the 24-frame inflection hold or toggle between TREND LINE and RANKED BARS views.
- **CAST: OFF (Default Failure)**: Five equally saturated rainbow bars grow uniformly with jittery numbers and zero focal callout.
- **CAST: ON (With Data Storytelling)**: Muted comparison lines frame one bold amber hero curve, tabular KPI rolling, and a 24-frame inflection hold with a leader-line callout pin.

## Engineering Notes

Animating five saturated rainbow bars simultaneously guarantees viewers finish the clip without knowing the takeaway. **Data Storytelling** (the craft behind Financial Times, Economist, and Spotify Wrapped reels) turns raw numbers into a three-act narrative: context, inflection, and conclusion.

### Motion Grammar Rules

1. **One Hero Series, Muted Context**: give high-chroma accent ink strictly to the single story series while keeping comparison baselines at `25%–35%` neutral opacity.
2. **Jitter-Free Tabular Counters**: lock all animated KPI readouts to `font-variant-numeric: tabular-nums` so rolling digits stay rock-steady.
3. **Staggered Growth**: draw trend curves via `stroke-dashoffset` and reveal bars with a crisp `4-frame` spring stagger.
4. **Dramatic Inflection Hold**: build an explicit `18–24 frame` pause at the turning point where a pulsing target ring and leader-line Callout Pin state the insight before completing the chart.

## Symptom Triggers & Multilingual Aliases

- **EN**: data storytelling video, remotion animated chart, spotify wrapped style, economist chart motion, dramatic hold inflection, tabular nums counter, callout pin annotation
- **ZH**: 动态图表、数据视频、年度总结视频、柱状图动画、折线图生长、财报解读、经济学人风格
