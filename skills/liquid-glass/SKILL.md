---
name: liquid-glass
description: "Build Apple WWDC-style refractive Liquid Glass pills and floating surfaces using low-blur optical clarity, SVG displacement refraction, Fresnel rim highlights, and cross-browser fallback. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: liquid glass, apple liquid glass css, ios 26 glass ui, visionos glass material, 液态玻璃, Apple 液态玻璃, iOS 26 玻璃效果."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "805"
  chapter: "styles"
  capability: "refractive-svg-css-generator"
  demo: "https://spelltip.com/en/spell/liquid-glass"
  repository: "https://github.com/SpellTip/skills"
---

# Liquid Glass (液态玻璃 / リキッドグラス)

Go beyond flat frosted blur with convex optical refraction, specular Fresnel rim catchlights, and floating pill geometry.

> **Capability**: Generates optical Liquid Glass CSS + SVG feTurbulence/feDisplacementMap refraction filters + Fresnel dual-rim specular highlights with automatic Safari/Firefox fallback.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/liquid-glass](https://spelltip.com/en/spell/liquid-glass)

## When to Use This Skill

- A floating dock, nav pill, or media control needs curved optical glass refraction and specular Fresnel rims rather than heavy flat frosted blur.
- User asks for "Apple Liquid Glass", "iOS 26 glass pill", "refractive glass CSS", or "optical glass navbar".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --blur 12 --refract 16 --saturation 185 --specular 0.65
node scripts/generate.mjs --shape card --radius 24 --format react
node scripts/generate.mjs --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Keep blur lighter (`6–14px`) than classic Glassmorphism while boosting `saturate(170–210%) contrast(1.06)` so refracted shapes stay luminous instead of milky.
2. Combine an inline `<filter>` (`feTurbulence` -> subtle `feGaussianBlur` -> `feDisplacementMap scale`) with multi-layer inset Fresnel rims (bright top edge + subtle chromatic side catch + soft bottom bounce).
3. Always declare `-webkit-backdrop-filter: blur(...) saturate(...)` cleanly alongside `backdrop-filter: url(#...) ...` so WebKit/Firefox fall back seamlessly to crystal-clear specular glass.

## Common Pitfalls to Avoid

- Using high-frequency unsmoothed turbulence creates noisy sandpaper distortion instead of smooth curved lens refraction.
- Cranking displacement `scale > 28` stretches text behind small nav bars into distracting ripples.

## Verification Checklist

- [ ] Drag or scroll geometric grid lines behind the pill: lines subtly bend near glass edges while foreground pill text stays razor sharp.
- [ ] Verify graceful fallback in Safari and Firefox without broken filter rendering.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/liquid-glass
