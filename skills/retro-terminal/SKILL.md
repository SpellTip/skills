---
name: retro-terminal
description: "Build authentic, readable Retro Terminal CRT interfaces with calibrated phosphor palettes, hairline scanlines, subtle phosphor bloom, and zero-headache accessibility guards. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: retro terminal, tui aesthetic, crt amber console, command line ui, 复古终端, 终端风格, TUI 界面."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "804"
  chapter: "styles"
  capability: "crt-theme-css-generator"
  demo: "https://spelltip.com/en/spell/retro-terminal"
  repository: "https://github.com/SpellTip/skills"
---

# Retro Terminal (复古终端 / レトロターミナル)

Want tactile developer-instrument aura instead of another rounded dark widget? Ask AI for Retro Terminal TUI.

> **Capability**: Generates authentic phosphor CRT palettes (amber P3, green P1, ice phosphor), GPU-cheap scanline overlays, bloom glows, and reduced-motion flicker guards.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/retro-terminal](https://spelltip.com/en/spell/retro-terminal)

## When to Use This Skill

- User asks for "retro CRT terminal UI", "Fallout / Pip-Boy / amber phosphor aesthetic", "hacker console", or "scanline CLI theme".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --phosphor amber --scanline-opacity 0.14
node scripts/generate.mjs --phosphor green --glow 0.4 --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Stick to a strict monochrome phosphor palette (deep charcoal-black tube background + single phosphor hue + 2 dimmed luminance levels) rather than rainbow syntax colors.
2. Render scanlines via a lightweight `repeating-linear-gradient` overlay with `pointer-events: none` and capped opacity (`<= 0.18`) so text legibility never degrades.
3. Disable cursor blink / CRT hum / flicker animations under `prefers-reduced-motion: reduce`.

## Common Pitfalls to Avoid

- Heavy multi-pass `text-shadow` blurs (`> 12px` at full opacity) turn crisp monospace characters into unreadable radioactive fog.
- Adding animated jitter or high-frequency flicker triggers migraines and fails WCAG 2.3.1.

## Verification Checklist

- [ ] Read a 10-line code block inside the terminal: scanlines add texture without cutting glyph contrast below AA.
- [ ] Toggle `prefers-reduced-motion: reduce`: all blinking and sweep animations freeze cleanly.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/retro-terminal
