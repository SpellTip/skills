---
name: film-grain
description: "Composite zero-mean monochrome SVG feTurbulence film grain over dark gradients to eliminate 8-bit banding while keeping typography razor-sharp. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: css film grain, svg feturbulence noise css, grainy gradient css, fix gradient banding css, 胶片颗粒 CSS, 噪点渐变纹理, SVG feTurbulence 噪点."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "208"
  chapter: "visual"
  capability: "svg-css-texture-generator"
  demo: "https://spelltip.com/en/spell/film-grain"
  repository: "https://github.com/SpellTip/skills"
---

# Film Grain (胶片颗粒 / フィルムグレイン)

Dark gradients looking like banded plastic? Composite subtle zero-mean Film Grain via SVG feTurbulence.

> **Capability**: Generates zero-dependency inline SVG feTurbulence monochrome film grain overlays in CSS and Tailwind CSS v4 to break 8-bit gradient banding.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/film-grain](https://spelltip.com/en/spell/film-grain)

## When to Use This Skill

- Dark gradients show staircase quantization banding or look like sterile plastic.
- User asks for "CSS film grain", "SVG feTurbulence noise", or "grainy gradient overlay".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --frequency 0.78 --octaves 3 --opacity 0.07 --format css
node scripts/generate.mjs --blend soft-light --format tailwind
node scripts/generate.mjs --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Desaturate SVG `feTurbulence` with `feColorMatrix type="saturate" values="0"` so grain adds zero color cast and preserves average luminance.
2. Keep production overlay opacity restrained (`0.04–0.08`) with `mix-blend-mode: overlay` or `soft-light`.
3. Mount grain on a `pointer-events: none` layer without blurring foreground text or borders.

## Common Pitfalls to Avoid

- Animating grain position at 60fps causes shimmer fatigue and violates `prefers-reduced-motion`; keep interface grain static.

## Verification Checklist

- [ ] Confirm dark gradients show smooth tactile transitions and foreground typography remains unblurred.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/film-grain
