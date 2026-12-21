---
name: kinetic-typography
description: "Direct broadcast-grade Remotion Kinetic Typography reels (Apple \"Don't Blink\" / Stripe style) with BPM-locked hard cuts, overflow-hidden masked baseline reveals, and full-frame polarity inversions. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: kinetic typography, remotion text animation, apple dont blink style, beat synced cuts, 动态排版, 苹果发布会风, 快剪文字."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "901"
  chapter: "video"
  capability: "remotion-beat-schedule-and-spring-generator"
  demo: "https://spelltip.com/en/spell/kinetic-typography"
  repository: "https://github.com/SpellTip/skills"
---

# Kinetic Typography (动态排版快剪 / キネティック・タイポグラフィ)

AI promo videos look like slow PowerPoint fades? Lock bold type to a beat grid with masked baseline reveals and hard polarity cuts.

> **Capability**: Computes exact BPM-locked Remotion <Sequence> frame schedules, masked baseline reveal spring configs, polarity-inversion cut indices, and typography tokens.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/kinetic-typography](https://spelltip.com/en/spell/kinetic-typography)

## When to Use This Skill

- User asks for "Apple Don't Blink style text video", "Remotion kinetic typography", "stop making my promo video look like PowerPoint fades", or "beat-synced bold text reel".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --bpm 120 --fps 30 --lines "NAME,THE CRAFT.,SPELL.,SHIP IN ONE SHOT." --theme apple
node scripts/generate.mjs --bpm 128 --fps 30 --beats-per-line 2 --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Every <Sequence from={} durationInFrames={}> boundary MUST lock onto integer BPM beat frames with zero crossfades.
2. Words MUST animate through an overflow: hidden Masked Baseline Reveal (translateY(115% -> 0%)) driven by spring(), never slow linear opacity fades.
3. Reserve full-frame polarity inversion (light <-> dark flip) for the climax beat to reset attention in a single frame.

## Common Pitfalls to Avoid

- Using crossfades or 0.8s linear opacity transitions between lines immediately makes the video feel like a slide deck.
- Leaving generous body-sized margins around text kills kinetic impact — headlines must fill 65%–80% of the viewport width.

## Verification Checklist

- [ ] Scrub across every scene boundary: cuts snap cleanly on exact beat frames with zero blurred overlap.
- [ ] Inspect the climax beat: background and foreground invert cleanly in 1 frame with >= 7:1 contrast.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/kinetic-typography
