---
name: ditherpunk
description: "Build unmistakable true 1-Bit Ditherpunk interfaces inspired by 1984 Macintosh HyperCard, Obra Dinn, Playdate, and Obsidian manuscripts—locking 2–3 solid ink colors, 0px pixel windows, 50% checkerboard dithered drop shadows, pinstripe titlebars, true binary 4×4 Bayer dot-matrix fills, and integer-scaled 12px/24px bitmap pixel fonts. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: ditherpunk, 1-bit ui aesthetic, 1-bit design system, bayer dot matrix ui, 1-Bit 抖动美学, Ditherpunk, 黑曜石手稿风."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "806"
  chapter: "styles"
  capability: "1bit-dither-theme-and-contrast-generator"
  demo: "https://spelltip.com/en/spell/ditherpunk"
  repository: "https://github.com/SpellTip/skills"
---

# Ditherpunk (1-Bit 抖动美学 / 1-Bit ディザー美学)

Zero blur, pure 1-bit ink — lock 2–3 colors, 0px hairlines, subtle Bayer dither shadows, and crisp 12px bitmap pixel UI typography.

> **Capability**: Generates true-binary 1-bit Ditherpunk CSS tokens, SVG Bayer 25%/50%/75% dot-matrix tiles, 50% checkerboard dithered drop shadows, 1-bit pinstripe titlebars, integer-scaled bitmap pixel typography rules, and WCAG contrast verification across Obsidian, Mac 1984, and Playdate presets.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/ditherpunk](https://spelltip.com/en/spell/ditherpunk)

## When to Use This Skill

- User asks for "Ditherpunk UI", "1-bit aesthetic", "1984 Macintosh / HyperCard / Playdate / Obra Dinn UI", "checkerboard dither shadow", or "pixel font 1-bit web design".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --preset obsidian --cell-px 2
node scripts/generate.mjs --preset mac1984 --cell-px 2 --format tailwind
node scripts/generate.mjs --preset playdate --cell-px 3 --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Lock every screen to a strict 2–3 token solid ink palette (1 ground + 1 primary ink + at most 1 accent) and ban smooth gradients, soft blur shadows, and translucent rgba midtone cheating.
2. Enforce `border-radius: 0px` globally with `2px solid` window frames, classic 1-bit horizontal pinstripe titlebars, and `6px × 6px` offset 50% Bayer checkerboard dithered drop shadows (`image-rendering: pixelated`).
3. Build surface shading, atmospheric ramps, and hover states from true binary 4×4 Bayer SVG tiles (`12% / 25% / 50% / 75% / 100%`) while keeping body text on solid flat backing.
4. Use crisp integer-scaled bitmap pixel typography (`12px` / `24px`, `font-weight: 400`, `font-synthesis: none`, `-webkit-font-smoothing: none`) and verify WCAG AA (`>= 4.5:1`) ink-to-surface contrast.

## Common Pitfalls to Avoid

- Using faint translucent `rgba(..., 0.12)` dots and anti-aliased sans/serif fonts produces a mild dark card instead of true razor-sharp 1-bit Ditherpunk.
- Scaling bitmap pixel fonts to fractional sizes (like `13px` or `15px`) or applying synthetic `font-bold` blurs pixel stems immediately.

## Verification Checklist

- [ ] Inspect every window and button: `border-radius` is strictly `0px`, shadows use crisp 50% checkerboard SVG tiling with zero blur, and active controls invert polarity cleanly.
- [ ] Verify bitmap typography uses integer multiples of `12px` (`12px`/`24px`) at weight `400` and computed WCAG contrast passes `>= 4.5:1`.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/ditherpunk
