---
name: vox-explainer
description: "Craft Vox-style Remotion editorial explainers with archival newsprint grain, tilted offset-shadow clippings, eased Highlighter Wipes, and quantized 12fps Boiling Line hand annotations. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: vox explainer, editorial collage video, highlighter wipe, boiling line, 科普视频风格, Vox风格, 荧光笔划线."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "903"
  chapter: "video"
  capability: "editorial-collage-and-boiling-line-generator"
  demo: "https://spelltip.com/en/spell/vox-explainer"
  repository: "https://github.com/SpellTip/skills"
---

# Vox Explainer (杂志拼贴解说风 / Vox エクスプレイナー)

Explainer videos look like sterile slides? Layer archival paper grain, animated highlighter wipes, clipped headlines, and 12fps boiling-line ink.

> **Capability**: Generates deterministic 12fps Posterize-Time step formulas, 3-frame Boiling Line SVG path offsets, Vox newsprint/highlighter palettes with contrast verification, and clip-path wipe timing.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/vox-explainer](https://spelltip.com/en/spell/vox-explainer)

## When to Use This Skill

- User asks for "Vox style explainer video in Remotion", "animated yellow highlighter wipe", "editorial collage animation", or "hand-drawn 12fps stop-motion look".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --fps 30 --posterize 12 --accent "#F6D84E" --seed 42
node scripts/generate.mjs --fps 60 --posterize 12 --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Replace pure `#FFFFFF` with warm archival paper (`#F4EFE6`) + subtle 4% grain so editorial overlays feel printed rather than sterile.
2. Animate highlighter emphasis via eased `clip-path: inset(0 X% 0 0)` sweeping left-to-right behind text, never instant boxes.
3. Quantize hand-drawn annotation paths to 12fps (`Math.floor(frame / (fps / 12))`) cycling 3 deterministic slight vertex offsets (Boiling Line).

## Common Pitfalls to Avoid

- Running hand-drawn SVG overlays at full 60fps looks digitally sterile instead of tactile.
- Using random `Math.random()` inside Remotion render breaks deterministic frame rendering — always use seeded offsets indexed by `boilingStep % 3`.

## Verification Checklist

- [ ] Ink `#1C1B18` on newsprint `#F4EFE6` and on highlighter `#F6D84E` both exceed WCAG AAA (>= 10:1).
- [ ] Scrubbing frame-by-frame confirms hand-drawn arrows hold cleanly for 2–3 frames before stepping to the next boiled variant.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/vox-explainer
