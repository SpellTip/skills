---
name: data-storytelling
description: "Choreograph FT / Economist / Spotify Wrapped style Remotion data videos with one hero series, muted comparison context, tabular-nums KPI counters, and a 24-frame inflection hold callout. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: data storytelling video, remotion animated chart, spotify wrapped style, economist chart motion, 动态图表, 数据视频, 年度总结视频."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "905"
  chapter: "video"
  capability: "data-reel-choreography-and-scale-generator"
  demo: "https://spelltip.com/en/spell/data-storytelling"
  repository: "https://github.com/SpellTip/skills"
---

# Data Storytelling (动态数据叙事 / データ・ストーリーテリング)

Charts in videos lose viewers in two seconds? Isolate one hero series, roll tabular counters, and pause at the inflection point with a crisp callout pin.

> **Capability**: Normalizes chart series, calculates 4-frame staggered spring entrances, injects an explicit 24-frame Dramatic Hold at the inflection point, and computes safe Callout Pin coordinates.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/data-storytelling](https://spelltip.com/en/spell/data-storytelling)

## When to Use This Skill

- User asks for "animated chart video in Remotion", "Spotify Wrapped / Economist data storytelling", "highlight inflection point with callout", or "prevent jittery animated numbers".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --values "18,29,44,118,152" --highlight-index 3 --fps 30 --hold-frames 24
node scripts/generate.mjs --values "10,14,22,88,110" --highlight-index 3 --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Reserve high-chroma accent ink exclusively for ONE hero series; comparison series MUST stay at 25%–35% neutral opacity.
2. Apply `font-variant-numeric: tabular-nums` on every animated KPI readout to eliminate horizontal digit jitter.
3. Insert an explicit 18–24 frame Dramatic Hold at the inflection point so viewers can read the Callout Pin before the chart moves on.

## Common Pitfalls to Avoid

- Animating 5 equally bright rainbow bars simultaneously leaves viewers with zero takeaway.
- Placing a callout box directly above a top-right peak without boundary clamping clips the label off-canvas.

## Verification Checklist

- [ ] Every normalized point and Callout Pin bounding box stays strictly inside the chart viewport bounds.
- [ ] The inflection hold window spans >= 18 frames before the final draw segment resumes.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/data-storytelling
