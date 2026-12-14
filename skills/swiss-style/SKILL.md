---
name: swiss-style
description: "Construct disciplined Swiss International Style layouts with strict modular grids, mathematical type ratios, hairline rules, left-aligned ragged-right typography, and restrained single-accent contrast. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: swiss style, international typographic style, swiss grid design, bauhaus grid, 瑞士风, 瑞士国际主义, 国际主义平面设计."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "802"
  chapter: "styles"
  capability: "grid-and-typography-scale-generator"
  demo: "https://spelltip.com/en/spell/swiss-style"
  repository: "https://github.com/SpellTip/skills"
---

# Swiss Style (瑞士国际主义 / スイススタイル)

Want razor-sharp order instead of centered template soup? Ask AI for Swiss International Style.

> **Capability**: Computes a mathematical International Typographic Style modular type scale, baseline-snapped line heights, and asymmetrical 12-column hairline grid tokens.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/swiss-style](https://spelltip.com/en/spell/swiss-style)

## When to Use This Skill

- User asks for "Swiss Style", "International Typographic Style", "Josef Müller-Brockmann grid", or "strict architectural poster UI".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --columns 12 --baseline 8 --ratio 1.414 --accent "#E10600"
node scripts/generate.mjs --ratio 1.333 --base-px 16 --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Snap every font size’s line-height to an exact integer multiple of the baseline grid (`4px` or `8px`) so adjacent columns align across horizontal rails.
2. Use flush-left, ragged-right grotesk typography with tight display tracking (`-0.03em`) and crisp `1px` structural hairline dividers instead of drop shadows or rounded bubbles.
3. Create dynamic asymmetry (e.g., 4-col index label + 8-col primary content) anchored by generous intentional negative space and at most ONE signal accent color.

## Common Pitfalls to Avoid

- Centering headings and body blocks undermines the rigid left-axis alignment that defines Swiss typography.
- Adding `border-radius: 16px` and soft shadows turns a Swiss grid into generic SaaS cards.

## Verification Checklist

- [ ] Overlay an `8px` horizontal baseline grid: baselines of side-by-side columns lock cleanly.
- [ ] Zero decorative drop shadows; hierarchy comes purely from scale contrast, weight, rules, and negative space.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/swiss-style
