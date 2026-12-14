---
name: neo-brutalism
description: "Build unmistakable Neo-Brutalist interfaces with thick ink borders, 0px-blur hard offset shadows, tactile press-to-shadow physics, and verified high-contrast palettes. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: neo brutalism, neubrutalism, gumroad style, thick black borders, 新粗野主义, 新野兽派, 粗黑边框."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "801"
  chapter: "styles"
  capability: "design-token-and-contrast-generator"
  demo: "https://spelltip.com/en/spell/neo-brutalism"
  repository: "https://github.com/SpellTip/skills"
---

# Neo-Brutalism (新粗野主义 / ネオブルータリズム)

Tired of soft gray SaaS cards that all look identical? Tell AI to use Neo-Brutalism.

> **Capability**: Generates crisp 0px-blur Neo-Brutalism CSS tokens, press-translation button states, and verifies WCAG AA contrast ratios mathematically.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/neo-brutalism](https://spelltip.com/en/spell/neo-brutalism)

## When to Use This Skill

- User asks for "Gumroad / Figma Config / Neo-Brutalism style", "bold outlines with hard drop shadow", or "anti-minimalist graphic poster UI".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --bg "#FFFDF5" --ink "#111111" --accent "#FFDE00"
node scripts/generate.mjs --border-px 3 --shadow-offset 6 --format tailwind
node scripts/generate.mjs --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Hard offset shadows MUST have `0px` blur and `0px` spread (`box-shadow: 5px 5px 0 #111111`) — any blur immediately breaks the Neo-Brutalist language.
2. Interactive press states translate the element directly onto its shadow (`transform: translate(5px, 5px); box-shadow: 0 0 0 #111111;`) for physical stamp feedback.
3. Maintain strict WCAG AA contrast (`>= 4.5:1`) between ink and every surface/accent fill.

## Common Pitfalls to Avoid

- Mixing soft drop shadows, subtle gray borders, or glassy blur with thick black outlines looks accidental instead of intentional.
- Putting 5 neon colors on one card destroys hierarchy — lock to 1 neutral canvas + 1 ink + 1 primary punch accent.

## Verification Checklist

- [ ] Press and hold buttons: element physically seats into its hard shadow with zero layout shift of neighbors.
- [ ] Computed contrast ratios for ink-on-canvas and ink-on-accent both pass `>= 4.5:1`.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/neo-brutalism
