---
name: oklch
description: "Replace uneven HSL palettes with CSS Color 4 OKLCH tokens that lock perceived lightness (L) and chroma (C) across every hue angle. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: oklch css, oklch vs hsl, perceptual lightness palette, hsl yellow too bright blue too dark, OKLCH 配色, 感知均匀色域, HSL 明度不均."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "211"
  chapter: "visual"
  capability: "color-palette-css-generator"
  demo: "https://spelltip.com/en/spell/oklch"
  repository: "https://github.com/SpellTip/skills"
---

# OKLCH (感知均匀色域 / OKLCH 知覚均等色空間)

Yellow badges blinding bright while blue sinks dark in HSL? Lock perceptual lightness with OKLCH.

> **Capability**: Generates perceptually uniform CSS Color 4 OKLCH palettes, relative hover tokens, and Tailwind CSS v4 @theme blocks with constant L* lightness.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/oklch](https://spelltip.com/en/spell/oklch)

## When to Use This Skill

- Yellow badges look blindingly bright while blue badges look dark at the same HSL lightness.
- User asks for "OKLCH palette", "perceptually uniform colors", or "Tailwind v4 @theme oklch tokens".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --lightness 0.72 --chroma 0.13 --base-hue 25 --format css
node scripts/generate.mjs --steps 6 --format tailwind
node scripts/generate.mjs --lightness 0.68 --chroma 0.12 --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Lock perceptual lightness `L` and sRGB/P3-safe chroma `C` (`0.08–0.14`) across hue rotations so every semantic badge shares equal visual weight.
2. Keep foreground/background lightness delta `ΔL >= 0.42` for predictable WCAG AA readability across all hues.
3. Derive hover and active variants cleanly with CSS relative color syntax `oklch(from var(--token) calc(l + 0.06) c h)`.

## Common Pitfalls to Avoid

- Setting chroma `C > 0.20` clips inconsistently across sRGB hues; keep UI semantic chroma within `0.08–0.15`.

## Verification Checklist

- [ ] Verify every generated hue swatch stays readable with identical foreground text color.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/oklch
