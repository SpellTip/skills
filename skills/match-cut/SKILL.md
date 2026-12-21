---
name: match-cut
description: "Direct viral 7-second Remotion Match Cut / Graphic Match Cut brand teasers with a pixel-locked (50%, 50%) center emblem, 25 monotonically decelerating 0ms hard cuts, Bayer dither & silkscreen archetypes, terminal type-out lockup, and cut-locked 4-layer procedural BGM. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: match cut, graphic match cut, logo match cut, match cut montage, 匹配剪辑, 图形匹配剪辑, 中心锚点快切."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "906"
  chapter: "video"
  capability: "match-cut-roulette-schedule-and-bgm-wav-synthesizer"
  demo: "https://spelltip.com/en/spell/match-cut"
  repository: "https://github.com/SpellTip/skills"
---

# Match Cut (匹配剪辑 / マッチカット)

7-second launch teasers feel like sluggish slideshows? Pin the emblem dead-center (50%, 50%), hard-cut across 25 accelerating-to-braking Graphic Match Cut scenes with Bayer dither & silkscreen ink, and score it with cut-locked 4-layer BGM.

> **Capability**: Solves monotonically decelerating Remotion Graphic Match Cut / Logo Match Cut frame schedules, validates 3-color contrast & center-emblem polarity, rotates 24 authentic viral visual archetypes, and synthesizes a full 4-layer cut-locked PCM WAV BGM track (pentatonic marimba + 808 sub-bass + sweeping synth pad + lockup chord).
> **Interactive Sandbox**: [https://spelltip.com/en/spell/match-cut](https://spelltip.com/en/spell/match-cut)

## When to Use This Skill

- User asks for "Match Cut in Remotion", "Graphic Match Cut", "Logo Match Cut montage", "7-second viral AI launch teaser", or "center-locked logo rapid cuts that slow down like a roulette wheel with synced BGM".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --duration 7 --fps 30 --cuts 24 --brand "#D4A359"
node scripts/generate.mjs --duration 7 --fps 30 --cuts 24 --audio-mode bgm --out-wav ./match-cut-bgm.wav --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Keep the brand emblem locked at exact viewport center (50%, 50%) and constant scale across every pre-lockup shot (0px positional drift), flipping its light/dark polarity (and adjusting mid-tone brand fills when needed) to guarantee >= 4.5:1 WCAG contrast.
2. Maintain continuous internal backdrop motion inside every shot (scrolling opposing marquees, vertical rolling lists, rotating circular text rings, zooming tunnels, swirling Bayer 4x4 tech-dither fields, 45-degree silkscreen halftone ink waves) so the world moves around a motionless center anchor.
3. Enforce a strictly non-decreasing frame-duration ramp (e.g., 2f -> 2f -> 3f -> 4f -> 6f -> 9f -> 16f -> 22f -> Lockup) with 0ms hard cuts and zero opacity crossfades.
4. Constrain the entire reel to a 3-color palette enriched with ordered Bayer dithering and silkscreen halftone ink textures while rotating heterogeneous visual archetypes so adjacent cuts never share the same layout.
5. Trigger a short (~45ms) woodblock/marimba percussion transient + 808 sub-bass + sweeping synth pad on every cut boundary and resolve with typewriter clicks and an Fmaj9 chord on the final wordmark lockup.

## Common Pitfalls to Avoid

- Using uniform slide durations or crossfades destroys the scroll-stopping roulette deceleration tension.
- Letting the logo shift coordinates or scale between cuts breaks foveal lock and turns rapid 15Hz cuts into visual fatigue.
- Mixing 5+ unrelated accent colors or pasting unstyled screenshots breaks brand cohesion — duotone or halftone-treat photographic frames into the 3-color system.

## Verification Checklist

- [ ] Confirm every pre-lockup cut duration satisfies duration[i] >= duration[i-1] and total sequence frames match duration * fps exactly.
- [ ] Scrub frame-by-frame across cut boundaries: the center emblem stays within 0px of (50%, 50%) and audio transients land on exact cut frames.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/match-cut
