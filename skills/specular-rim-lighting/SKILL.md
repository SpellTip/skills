---
name: specular-rim-lighting
description: "Replace flat uniform borders on dark/elevated UI surfaces with directional overhead specular rim lighting using masked 1px gradient borders and inset top highlights. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: metallic bevel highlight, directional border glow, white tape border, chamfer reflection, 倒角高光, 金属描边像白胶带, 倒角高光不会走."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "201"
  chapter: "visual"
  capability: "lighting-css-generator"
  demo: "https://spelltip.com/en/spell/specular-rim-lighting"
  repository: "https://github.com/SpellTip/skills"
---

# Specular Rim Lighting (倒角高光 / リムライト)

Flat white borders look like masking tape? Real glass and metal catch light along one edge—Specular Rim Lighting.

> **Capability**: Generates physically directional top-edge specular highlight + masked 1px gradient hairline borders for dark and light elevated cards.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/specular-rim-lighting](https://spelltip.com/en/spell/specular-rim-lighting)

## When to Use This Skill

- Dark-mode cards, toolbars, or pills look flat or muddy with uniform `border: 1px solid rgba(255,255,255,0.12)`.
- User asks for "Linear/Raycast/Apple dark card depth", "bevel highlight", or "top edge light catch".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --mode dark --intensity 0.28 --radius 16
node scripts/generate.mjs --mode dark --angle 180 --accent "#D4A359" --format css
node scripts/generate.mjs --mode light --intensity 0.7 --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Simulate a single consistent overhead key light: brightest specular catch on the top edge, fading along sides, darkest at the bottom rim.
2. Use a masked pseudo-element (`mask-composite: exclude`) for crisp 1px gradient borders that work cleanly with any `border-radius`.
3. Pair the top inset highlight (`inset 0 1px 0 ...`) with a grounded external drop shadow so elevation reads physically rather than glowing like neon.

## Common Pitfalls to Avoid

- Putting bright highlights on all four sides destroys directional light cues and looks like a wireframe outline.
- Making specular alpha too high (`> 0.35` on dark obsidian) creates harsh white stripes instead of subtle chamfered metal/glass sheen.

## Verification Checklist

- [ ] Compare side-by-side against a uniform 1px border: the surface reads as elevated with zero extra box-shadow clutter.
- [ ] Inspect rounded corners at 2x zoom: gradient border stays crisp 1px with no corner aliasing artifacts.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/specular-rim-lighting
