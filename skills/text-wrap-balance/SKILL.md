---
name: text-wrap-balance
description: "Eliminate lonely orphan words on headings and paragraphs using native CSS text-wrap: balance and text-wrap: pretty without hardcoded <br> breaks. Includes an executable Node.js script (scripts/generate.mjs) for deterministic computation/generation. Triggers: text-wrap balance, prevent orphan word css, balanced headline wrapping, text-wrap balance vs pretty, 标题均衡换行, 消除孤词 CSS, text-wrap balance."
license: MIT
compatibility: "Requires Node.js 18+ to run bundled zero-dependency ESM scripts."
metadata:
  author: SpellTip
  spell_no: "238"
  chapter: "visual"
  capability: "typography-css-generator"
  demo: "https://spelltip.com/en/spell/text-wrap-balance"
  repository: "https://github.com/SpellTip/skills"
---

# CSS Text-Wrap Balance (标题均衡换行 / 見出し均等折り返し)

Hero headlines ending with one lonely orphan word? One CSS line—text-wrap: balance—equalizes every line.

> **Capability**: Emits production CSS & Tailwind v4 text-wrap: balance (headings) and text-wrap: pretty (body copy) typography rules with optimal ch measure.
> **Interactive Sandbox**: [https://spelltip.com/en/spell/text-wrap-balance](https://spelltip.com/en/spell/text-wrap-balance)

## When to Use This Skill

- Hero headlines, card titles, or modal headers strand a single orphan word on the last line.
- User asks for "text-wrap balance", "prevent orphan words CSS", or "text-wrap balance vs pretty".

## Executable Tooling Workflow

Run the bundled zero-dependency script `scripts/generate.mjs` instead of hand-estimating math, stops, or boilerplate:

```bash
node scripts/generate.mjs --heading-ch 22 --body-ch 65 --format css
node scripts/generate.mjs --format tailwind
node scripts/generate.mjs --json
```

Pass `--help` to inspect all options or `--json` for structured machine-readable output.

## Non-Negotiable Engineering Invariants

1. Apply `text-wrap: balance` exclusively to short display text (`h1`–`h3`, card titles, tooltips) capped around 6–10 lines.
2. Use `text-wrap: pretty` on body paragraphs (`<p>`) to eliminate trailing orphans without aggressively shrinking earlier lines.
3. Remove hardcoded aesthetic `<br>` tags that break across responsive viewports and translations.

## Common Pitfalls to Avoid

- Applying `text-wrap: balance` globally to long body copy triggers browser bailout thresholds and degrades line rhythm.

## Verification Checklist

- [ ] Resize headings from 320px to 1280px and confirm balanced multi-line silhouettes with zero manual <br> tags.

## Deeper Reference

- Full engineering breakdown, CAST OFF -> ON diff, and multilingual symptom map: [references/spec.md](references/spec.md)
- Live interactive before/after sandbox: https://spelltip.com/en/spell/text-wrap-balance
