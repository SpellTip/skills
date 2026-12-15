---
name: floyd-steinberg-dithering
description: "Convert continuous grayscale buffers into organic, grid-free 1-bit stipple halftones using Floyd–Steinberg error diffusion with optional serpentine scanning. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: floyd steinberg dithering, error diffusion dithering, 1-bit stipple halftone, e-ink dithering algorithm, Floyd-Steinberg 抖动, 误差扩散抖动, 1-bit 版画点阵."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "239"
  chapter: "visual"
  capability: "image-dither-code-generator"
  demo: "https://spelltip.com/en/spell/floyd-steinberg-dithering"
  repository: "https://github.com/SpellTip/skills"
---

# Floyd–Steinberg Dithering (误差扩散抖动 / フロイド–スタインバーグ誤差拡散)

Want organic 1-bit stippled shading without visible Bayer grid tiles? Diffuse quantization error with Floyd–Steinberg.

> **Capability**: Emits serpentine Floyd–Steinberg 1-bit error-diffusion algorithms (7/16, 3/16, 5/16, 1/16) in TypeScript and generates sample 1-bit gradient SVGs.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/floyd-steinberg-dithering](https://spelltip.com/en/spell/floyd-steinberg-dithering)

## When to Use This Skill

- Static illustrations, e-ink screens, or thermal print layouts need organic 1-bit halftones without Bayer grid tiles.
- User asks for "Floyd–Steinberg dithering", "error diffusion 1-bit JS", or "Bayer vs Floyd–Steinberg".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --serpentine true --format ts
node scripts/generate.mjs --width 64 --height 16 --format svg
node scripts/generate.mjs --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Diffuse signed error `err = oldVal - newVal` to four unvisited neighbors summing to `16/16`: right `+7/16`, bottom-left `+3/16`, bottom `+5/16`, bottom-right `+1/16`.
2. Enable serpentine scanning (alternating row directions) on static photos to prevent diagonal worm artifacts.
3. Use Floyd–Steinberg for static imagery and e-ink; switch to ordered Bayer dithering for animated 60fps shaders.

## Common Pitfalls to Avoid

- Quantizing directly in gamma-encoded sRGB without linear luminance introduces mid-tone darkening.

## Verification Checklist

- [ ] Confirm smooth linear ramps convert into organic stipple density with no visible repeating grid.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/floyd-steinberg-dithering
