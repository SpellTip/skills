---
name: thin-film-interference
description: "Generate physically grounded iridescent holographic foil and soap-bubble sheen using thin-film optical interference (Δ = 2nd cosθ) instead of gaudy generic rainbows. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: thin film interference, holographic card, iridescence, holographic foil, 薄膜干涉, 全息镭射卡, 闪卡特效."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "204"
  chapter: "visual"
  capability: "optical-physics-generator"
  demo: "https://spelltip.com/en/spell/thin-film-interference"
  repository: "https://github.com/SpellTip/skills"
---

# Thin-Film Interference (薄膜干涉 / 薄膜干渉)

Stop slapping a static rainbow gradient on holographic cards—real iridescent shift comes from Thin-Film Interference.

> **Capability**: Solves physical thin-film optical path difference (Δ = 2·n·d·cosθ) across viewing angles to emit authentic iridescent foil CSS gradients and GLSL spectral shaders.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/thin-film-interference](https://spelltip.com/en/spell/thin-film-interference)

## When to Use This Skill

- A membership card, collectible badge, or hero button needs angle-dependent pearlescent or holographic foil shimmer.
- User asks for "iridescent card", "holographic sheen", "oil slick shimmer", or "thin-film interference".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --thickness-nm 420 --ior 1.38 --format css
node scripts/generate.mjs --thickness-nm 560 --ior 1.5 --format glsl
node scripts/generate.mjs --thickness-nm 420 --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Compute spectral color shifts from optical path difference $\Delta = 2 n d \cos\theta_t + \lambda/2$ across RGB channels (650nm, 532nm, 460nm) rather than arbitrary HSV rainbow cycles.
2. Blend the iridescence subtly with `mix-blend-mode: color-dodge` or low-opacity overlay (`0.22–0.45`) driven by pointer tilt (`--tilt-x`, `--tilt-y`) so typography contrast stays WCAG AA compliant.
3. Disable continuous shimmer animations under `prefers-reduced-motion: reduce`, falling back to a calm static sheen.

## Common Pitfalls to Avoid

- Using a saturated 100%-opacity `linear-gradient(red, yellow, lime, cyan, blue, magenta)` looks like 1998 WordArt instead of optical thin-film interference.
- Letting foil highlights wash over body text destroys readability — isolate foil to border/background layers or cap blend opacity.

## Verification Checklist

- [ ] Sweep viewing angle `--foil-angle` from `0°` to `75°`: hues shift smoothly through physically consistent interference orders.
- [ ] Text on the card maintains >= 4.5:1 contrast across the entire tilt range.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/thin-film-interference
