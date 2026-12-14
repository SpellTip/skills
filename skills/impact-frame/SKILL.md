---
name: impact-frame
description: "Deliver anime-grade critical hit punctuation using 1–3 frame high-contrast monochrome/inverted Impact Frames synchronized with hitstop and protected by photosensitive safety caps. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: anime slash impact flash, heavy attack lacks punch, black and white crit frame, sakuga impact frame, 冲击帧, 重击看着不够狠, 大招命中缺瞬间爆发."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "111"
  chapter: "game-feel"
  capability: "animation-sequence-and-shader-generator"
  demo: "https://spelltip.com/en/spell/impact-frame"
  repository: "https://github.com/SpellTip/skills"
---

# Impact Frame (冲击帧 / インパクトフレーム)

That blinding 2-frame black-and-white flash on anime crits and parries? Tell AI to add an Impact Frame.

> **Capability**: Plans 1–3 frame high-contrast monochrome/inverted Impact Frame flashes synced inside Hitstop windows with photosensitivity cooldown guards.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/impact-frame](https://spelltip.com/en/spell/impact-frame)

## When to Use This Skill

- Critical hits, parries, or boss finishers need unmistakable instantaneous visual punctuation.
- User asks for "anime impact frames", "1-frame black/white invert flash", or "Sakuga hit flash".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --frames 2 --palette bw --engine ts
node scripts/generate.mjs --frames 2 --engine shader
node scripts/generate.mjs --frames 3 --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Strictly cap impact flashes to `1–3 frames` (`16–50ms` at 60fps) synchronized to the start of a Hitstop pause — never stretch them across slow animations.
2. Enforce a cooldown (`>= 400ms`) and a user-accessible Reduced Flash setting (replacing full-screen invert with localized silhouette flash) to respect WCAG 2.3.1 photosensitivity guidelines (<= 3 flashes/sec).
3. Preserve clear positive/negative figure-ground silhouette contrast so the strike pose reads instantaneously.

## Common Pitfalls to Avoid

- Flashing full-screen white repeatedly on multi-hit attacks causes severe eye strain and violates accessibility safety thresholds.
- Running impact frames AFTER hitstop instead of ON the first frames of impact breaks the audio-visual sync.

## Verification Checklist

- [ ] Trigger two crits back-to-back within 200ms: cooldown suppresses the second full-screen invert cleanly.
- [ ] Step frame-by-frame: Frame 0 = solid negative silhouette, Frame 1 = inverted ink flash, Frame 2 = normal scene resumes.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/impact-frame
